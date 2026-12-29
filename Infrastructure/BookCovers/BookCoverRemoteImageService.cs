namespace Infrastructure.BookCovers;

using FluentValidation;

public sealed class BookCoverRemoteImageService : IBookCoverRemoteImageService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IBookCoverStorage _storage;

    public BookCoverRemoteImageService(IHttpClientFactory httpClientFactory, IBookCoverStorage storage)
    {
        _httpClientFactory = httpClientFactory;
        _storage = storage;
    }

    public async Task<BookCoverStoredFiles> SaveFromUrlAsync(Guid ownerId, Guid bookId, string imageUrl,
        CancellationToken cancellationToken)
    {
        if (!Uri.TryCreate(imageUrl, UriKind.Absolute, out var imageUri) ||
            !imageUri.IsHttpOrHttps())
        {
            throw new ValidationException(BookCoverValidationMessages.InvalidRemoteUrl);
        }

        await EnsureRemoteHostAllowedAsync(imageUri, cancellationToken);

        using var download = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        download.CancelAfter(PublicNetworkHttp.DownloadTimeout);
        using var client = _httpClientFactory.CreateClient(BookCoverHttpClients.Images);
        using var response =
            await client.GetAsync(imageUri, HttpCompletionOption.ResponseHeadersRead, download.Token);
        if (!response.IsSuccessStatusCode)
        {
            throw new ValidationException($"Image URL returned HTTP {(int)response.StatusCode}.");
        }

        await using var imageStream = await response.Content.ReadAsStreamAsync(download.Token);
        return await _storage.SaveAsync(
            ownerId,
            bookId,
            imageStream,
            Path.GetFileName(imageUri.LocalPath),
            response.Content.Headers.ContentType?.MediaType,
            download.Token);
    }

    private static async Task EnsureRemoteHostAllowedAsync(Uri imageUri, CancellationToken cancellationToken)
    {
        if (imageUri.IsLoopback)
        {
            throw new ValidationException(BookCoverValidationMessages.RemoteHostNotAllowed);
        }

        if ((await PublicNetworkHttp.ResolvePublicAsync(imageUri.DnsSafeHost, cancellationToken)).Length == 0)
        {
            throw new ValidationException(BookCoverValidationMessages.RemoteHostNotAllowed);
        }
    }
}

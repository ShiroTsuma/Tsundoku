namespace Application.UnitTests;

using System.Net;
using System.Net.Sockets;
using Infrastructure.BookCovers;

public class PublicNetworkHttpTests
{
    [Theory]
    [InlineData("127.0.0.1")]
    [InlineData("10.1.2.3")]
    [InlineData("100.64.0.1")]
    [InlineData("169.254.169.254")]
    [InlineData("172.20.0.5")]
    [InlineData("192.168.1.1")]
    [InlineData("0.0.0.0")]
    [InlineData("255.255.255.255")]
    [InlineData("::1")]
    [InlineData("::ffff:192.168.1.1")]
    [InlineData("64:ff9b::c0a8:101")]
    [InlineData("fd00::1")]
    [InlineData("fe80::1")]
    public void IsPublic_ShouldRejectInternalAddresses(string address)
    {
        Assert.False(PublicNetworkHttp.IsPublic(IPAddress.Parse(address)));
    }

    [Theory]
    [InlineData("1.1.1.1")]
    [InlineData("172.32.0.1")]
    [InlineData("2606:4700:4700::1111")]
    public void IsPublic_ShouldAcceptPublicAddresses(string address)
    {
        Assert.True(PublicNetworkHttp.IsPublic(IPAddress.Parse(address)));
    }

    [Theory]
    [InlineData("127.0.0.1")]
    [InlineData("localhost")]
    public async Task Handler_ShouldNotConnectToInternalHost(string host)
    {
        using var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        var port = ((IPEndPoint)listener.LocalEndpoint).Port;
        using var client = new HttpClient(PublicNetworkHttp.CreateHandler(true));

        await Assert.ThrowsAsync<HttpRequestException>(() => client.GetAsync($"http://{host}:{port}/"));

        Assert.False(listener.Pending());
    }
}

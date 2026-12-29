namespace Infrastructure.Middleware;

/// <summary>Marks an endpoint whose body is page HTML, so script tags in it are expected input.</summary>
[AttributeUsage(AttributeTargets.Method)]
public sealed class AcceptsRawHtmlAttribute : Attribute;

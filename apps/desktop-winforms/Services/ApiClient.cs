using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using CamasirhaneErp.Models;

namespace CamasirhaneErp.Services;

public static class ApiClient
{
    private static readonly HttpClient _http = new()
    {
        BaseAddress = new Uri("http://localhost:3101/api/")
    };

    private static readonly JsonSerializerOptions _jsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public static string? Token { get; private set; }
    public static UserDto? CurrentUser { get; private set; }

    private class ErrorMessageDto
    {
        public string? message { get; set; }
    }

    private static async Task<T> ReadOrThrowAsync<T>(HttpResponseMessage res)
    {
        if (!res.IsSuccessStatusCode)
        {
            string msg = $"Sunucu hatası ({(int)res.StatusCode})";
            try
            {
                var err = await res.Content.ReadFromJsonAsync<ErrorMessageDto>(_jsonOptions);
                if (!string.IsNullOrWhiteSpace(err?.message))
                    msg = err.message;
            }
            catch
            {
                // Ignore parse fallback
            }
            throw new InvalidOperationException(msg);
        }

        var data = await res.Content.ReadFromJsonAsync<T>(_jsonOptions);
        return data ?? throw new InvalidOperationException("Sunucudan boş yanıt döndü.");
    }

    public static async Task<LoginResponseDto> LoginAsync(string username, string password)
    {
        var res = await _http.PostAsJsonAsync("auth/login", new { username, password });
        var data = await ReadOrThrowAsync<LoginResponseDto>(res);
        Token = data.token;
        CurrentUser = data.user;
        _http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", Token);
        return data;
    }

    public static async Task<List<OrderDto>> GetOrdersAsync(string? date = null, string? q = null)
    {
        var queryParts = new List<string>();
        if (!string.IsNullOrWhiteSpace(date))
            queryParts.Add($"date={Uri.EscapeDataString(date)}");
        if (!string.IsNullOrWhiteSpace(q))
            queryParts.Add($"q={Uri.EscapeDataString(q)}");

        string path = "orders" + (queryParts.Count > 0 ? "?" + string.Join("&", queryParts) : "");
        var res = await _http.GetAsync(path);
        return await ReadOrThrowAsync<List<OrderDto>>(res);
    }

    public static async Task<OrderDto> GetOrderByIdAsync(string id)
    {
        var res = await _http.GetAsync($"orders/{Uri.EscapeDataString(id)}");
        return await ReadOrThrowAsync<OrderDto>(res);
    }

    public static async Task<List<CustomerDto>> GetCustomersAsync(string? q = null)
    {
        string path = string.IsNullOrWhiteSpace(q) ? "customers" : $"customers?q={Uri.EscapeDataString(q)}";
        var res = await _http.GetAsync(path);
        return await ReadOrThrowAsync<List<CustomerDto>>(res);
    }

    public static async Task<CustomerDto> CreateCustomerAsync(string fullName, string phone, string district, string address)
    {
        var res = await _http.PostAsJsonAsync("customers", new
        {
            full_name = fullName,
            phone,
            district,
            address
        });
        return await ReadOrThrowAsync<CustomerDto>(res);
    }

    public static async Task<List<ServiceDto>> GetActiveServicesAsync()
    {
        var res = await _http.GetAsync("services?active=1");
        return await ReadOrThrowAsync<List<ServiceDto>>(res);
    }

    public static async Task<OrderDto> CreateOrderAsync(
        string customerId,
        string deliveryType,
        DateTime promisedDate,
        IEnumerable<object> items)
    {
        var payload = new
        {
            customer_id = customerId,
            delivery_type = deliveryType,
            promised_date = promisedDate.ToString("yyyy-MM-dd"),
            changed_by_name = CurrentUser?.full_name ?? "Kasiyer",
            items
        };
        var res = await _http.PostAsJsonAsync("orders", payload);
        return await ReadOrThrowAsync<OrderDto>(res);
    }

    public static async Task<BarcodeLookupDto> LookupBarcodeAsync(string barcode)
    {
        var res = await _http.GetAsync($"orders/barcode/{Uri.EscapeDataString(barcode.Trim())}");
        return await ReadOrThrowAsync<BarcodeLookupDto>(res);
    }

    public static async Task<OrderDto> UpdateOrderStatusByBarcodeAsync(string barcode, string status, string? note = null)
    {
        var res = await _http.PutAsJsonAsync($"orders/barcode/{Uri.EscapeDataString(barcode.Trim())}/status", new
        {
            status,
            note = note ?? string.Empty,
            changed_by_name = CurrentUser?.full_name ?? "Kasiyer"
        });
        return await ReadOrThrowAsync<OrderDto>(res);
    }

    public static async Task<PaymentResponseDto> AddPaymentAsync(string orderId, decimal amount, string method)
    {
        var res = await _http.PostAsJsonAsync("payments", new
        {
            order_id = orderId,
            amount,
            method
        });
        return await ReadOrThrowAsync<PaymentResponseDto>(res);
    }

    public static async Task<DailyReportDto> GetDailyReportAsync(string date)
    {
        var res = await _http.GetAsync($"reports/daily?date={Uri.EscapeDataString(date)}");
        return await ReadOrThrowAsync<DailyReportDto>(res);
    }
}

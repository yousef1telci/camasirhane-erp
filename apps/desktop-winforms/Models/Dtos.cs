namespace CamasirhaneErp.Models;

public class UserDto
{
    public string id { get; set; } = string.Empty;
    public string full_name { get; set; } = string.Empty;
    public string username { get; set; } = string.Empty;
    public string role { get; set; } = string.Empty;
    public string phone { get; set; } = string.Empty;
}

public class LoginResponseDto
{
    public string token { get; set; } = string.Empty;
    public UserDto user { get; set; } = new();
}

public class CustomerDto
{
    public string id { get; set; } = string.Empty;
    public string full_name { get; set; } = string.Empty;
    public string phone { get; set; } = string.Empty;
    public string district { get; set; } = string.Empty;
    public string address { get; set; } = string.Empty;

    public override string ToString() => $"{full_name} ({phone})";
}

public class ServiceDto
{
    public string id { get; set; } = string.Empty;
    public string name { get; set; } = string.Empty;
    public string category { get; set; } = string.Empty;
    public string unit { get; set; } = string.Empty;
    public decimal price { get; set; }
    public bool is_active { get; set; }

    public override string ToString() => $"{name} - {price:N2} ₺/{unit}";
}

public class OrderItemDto
{
    public string id { get; set; } = string.Empty;
    public string order_id { get; set; } = string.Empty;
    public string service_id { get; set; } = string.Empty;
    public string item_name { get; set; } = string.Empty;
    public decimal quantity { get; set; }
    public decimal unit_price { get; set; }
    public decimal line_total { get; set; }
    public string barcode { get; set; } = string.Empty;
    public string notes { get; set; } = string.Empty;
}

public class OrderStatusHistoryDto
{
    public string id { get; set; } = string.Empty;
    public string order_id { get; set; } = string.Empty;
    public string status { get; set; } = string.Empty;
    public string changed_by_name { get; set; } = string.Empty;
    public DateTime changed_at { get; set; }
    public string note { get; set; } = string.Empty;
}

public class PaymentDto
{
    public string id { get; set; } = string.Empty;
    public string order_id { get; set; } = string.Empty;
    public decimal amount { get; set; }
    public string method { get; set; } = string.Empty;
    public DateTime paid_at { get; set; }
}

public class OrderDto
{
    public string id { get; set; } = string.Empty;
    public string order_no { get; set; } = string.Empty;
    public string customer_id { get; set; } = string.Empty;
    public CustomerDto? customer { get; set; }
    public string status { get; set; } = string.Empty;
    public string delivery_type { get; set; } = string.Empty;
    public DateTime promised_date { get; set; }
    public decimal total_amount { get; set; }
    public decimal paid_amount { get; set; }
    public DateTime created_at { get; set; }
    public List<OrderItemDto> items { get; set; } = new();
    public List<OrderStatusHistoryDto> histories { get; set; } = new();
    public List<PaymentDto> payments { get; set; } = new();
}

public class BarcodeLookupDto
{
    public OrderItemDto item { get; set; } = new();
    public OrderDto order { get; set; } = new();
}

public class PaymentResponseDto
{
    public string id { get; set; } = string.Empty;
    public string order_id { get; set; } = string.Empty;
    public decimal amount { get; set; }
    public string method { get; set; } = string.Empty;
    public DateTime paid_at { get; set; }
    public OrderDto order { get; set; } = new();
}

public class DailyPaymentItemDto
{
    public string id { get; set; } = string.Empty;
    public string order_id { get; set; } = string.Empty;
    public string order_no { get; set; } = string.Empty;
    public string customer_name { get; set; } = string.Empty;
    public decimal amount { get; set; }
    public string method { get; set; } = string.Empty;
    public DateTime paid_at { get; set; }
}

public class DailyReportDto
{
    public string date { get; set; } = string.Empty;
    public decimal total_revenue { get; set; }
    public decimal nakit { get; set; }
    public decimal kredi_karti { get; set; }
    public decimal havale { get; set; }
    public List<DailyPaymentItemDto> payments { get; set; } = new();
    public List<OrderDto> orders { get; set; } = new();
}

public static class StageHelper
{
    public static readonly string[] OrderedStages =
    {
        "alindi",
        "yikamada",
        "utude",
        "hazir",
        "teslim_edildi"
    };

    public static string GetLabel(string status) => status switch
    {
        "alindi" => "Teslim Alındı",
        "yikamada" => "Yıkamada",
        "utude" => "Ütüde",
        "hazir" => "Hazır",
        "teslim_edildi" => "Teslim Edildi",
        _ => status
    };

    public static string? GetNextStage(string status)
    {
        int idx = Array.IndexOf(OrderedStages, status);
        if (idx >= 0 && idx < OrderedStages.Length - 1)
            return OrderedStages[idx + 1];
        return null;
    }

    public static Color GetRowColor(string status) => status switch
    {
        "alindi" => Color.FromArgb(224, 242, 254),
        "yikamada" => Color.FromArgb(224, 231, 255),
        "utude" => Color.FromArgb(254, 243, 199),
        "hazir" => Color.FromArgb(209, 250, 229),
        "teslim_edildi" => Color.FromArgb(241, 245, 249),
        _ => Color.White
    };
}

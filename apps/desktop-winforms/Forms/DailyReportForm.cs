using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class DailyReportForm : Form
{
    private readonly DateTimePicker _dtDate = new();
    private readonly Label _lblTotal = new();
    private readonly Label _lblNakit = new();
    private readonly Label _lblCard = new();
    private readonly Label _lblHavale = new();
    private readonly DataGridView _grid = new();

    public DailyReportForm()
    {
        Text = "Gün Sonu Kasa Raporu";
        StartPosition = FormStartPosition.CenterParent;
        ClientSize = new Size(780, 540);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 9.5F);

        BuildUi();
        Load += async (_, _) => await LoadReportAsync();
    }

    private void BuildUi()
    {
        var topPanel = new Panel
        {
            Dock = DockStyle.Top,
            Height = 56,
            BackColor = Color.White,
            Padding = new Padding(16, 12, 16, 10)
        };

        topPanel.Controls.Add(new Label
        {
            Text = "Rapor Tarihi:",
            Location = new Point(16, 18),
            AutoSize = true,
            Font = new Font("Segoe UI", 10F, FontStyle.Bold)
        });

        _dtDate.Location = new Point(116, 14);
        _dtDate.Size = new Size(160, 28);
        _dtDate.Format = DateTimePickerFormat.Short;
        _dtDate.ValueChanged += async (_, _) => await LoadReportAsync();

        var btnRefresh = new Button
        {
            Text = "Raporu Getir",
            Location = new Point(290, 12),
            Size = new Size(130, 32),
            BackColor = Color.FromArgb(2, 132, 199),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat
        };
        btnRefresh.Click += async (_, _) => await LoadReportAsync();

        topPanel.Controls.AddRange(new Control[] { _dtDate, btnRefresh });

        var cardsPanel = new FlowLayoutPanel
        {
            Dock = DockStyle.Top,
            Height = 100,
            Padding = new Padding(16, 10, 16, 10),
            BackColor = Color.Transparent
        };

        cardsPanel.Controls.Add(CreateStatCard("Toplam Ciro", _lblTotal, Color.FromArgb(14, 165, 233)));
        cardsPanel.Controls.Add(CreateStatCard("Nakit", _lblNakit, Color.FromArgb(16, 185, 129)));
        cardsPanel.Controls.Add(CreateStatCard("Kredi Kartı", _lblCard, Color.FromArgb(99, 102, 241)));
        cardsPanel.Controls.Add(CreateStatCard("Havale", _lblHavale, Color.FromArgb(245, 158, 11)));

        _grid.Dock = DockStyle.Fill;
        _grid.BackgroundColor = Color.White;
        _grid.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        _grid.ReadOnly = true;
        _grid.AllowUserToAddRows = false;
        _grid.RowHeadersVisible = false;
        _grid.Columns.Add("time", "Saat");
        _grid.Columns.Add("order_no", "Sipariş No");
        _grid.Columns.Add("customer", "Müşteri");
        _grid.Columns.Add("method", "Ödeme Yöntemi");
        _grid.Columns.Add("amount", "Tutar (₺)");

        Controls.Add(_grid);
        Controls.Add(cardsPanel);
        Controls.Add(topPanel);
    }

    private static Panel CreateStatCard(string title, Label valueLabel, Color accent)
    {
        var card = new Panel
        {
            Size = new Size(176, 78),
            BackColor = Color.White,
            Margin = new Padding(0, 0, 10, 0),
            BorderStyle = BorderStyle.FixedSingle
        };

        var bar = new Panel { Dock = DockStyle.Top, Height = 5, BackColor = accent };
        var lblTitle = new Label
        {
            Text = title,
            Location = new Point(10, 12),
            AutoSize = true,
            ForeColor = Color.FromArgb(100, 116, 139),
            Font = new Font("Segoe UI", 8.5F, FontStyle.Bold)
        };

        valueLabel.Location = new Point(10, 36);
        valueLabel.Size = new Size(154, 30);
        valueLabel.Font = new Font("Segoe UI", 12.5F, FontStyle.Bold);
        valueLabel.ForeColor = Color.FromArgb(15, 23, 42);
        valueLabel.Text = "0,00 ₺";

        card.Controls.AddRange(new Control[] { bar, lblTitle, valueLabel });
        return card;
    }

    private async Task LoadReportAsync()
    {
        try
        {
            string dateStr = _dtDate.Value.ToString("yyyy-MM-dd");
            var report = await ApiClient.GetDailyReportAsync(dateStr);

            _lblTotal.Text = $"{report.total_revenue:N2} ₺";
            _lblNakit.Text = $"{report.nakit:N2} ₺";
            _lblCard.Text = $"{report.kredi_karti:N2} ₺";
            _lblHavale.Text = $"{report.havale:N2} ₺";

            _grid.Rows.Clear();
            foreach (var p in report.payments)
            {
                _grid.Rows.Add(
                    p.paid_at.ToLocalTime().ToString("HH:mm"),
                    p.order_no,
                    p.customer_name,
                    p.method,
                    p.amount.ToString("N2")
                );
            }
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Rapor alınamadı: {ex.Message}", "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}

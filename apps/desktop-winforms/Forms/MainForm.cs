using CamasirhaneErp.Models;
using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class MainForm : Form
{
    private readonly DataGridView _grid = new();
    private readonly CheckBox _chkOnlyToday = new();
    private readonly Label _lblStatusInfo = new();
    private List<OrderDto> _orders = new();

    public MainForm()
    {
        Text = "Çamaşırhane & Kuru Temizleme ERP - Kasa ve Operasyon Merkezi";
        WindowState = FormWindowState.Maximized;
        MinimumSize = new Size(1080, 680);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 10F);

        BuildLayout();
        Load += async (_, _) => await LoadOrdersAsync();
    }

    private void BuildLayout()
    {
        var topBar = new Panel
        {
            Dock = DockStyle.Top,
            Height = 76,
            BackColor = Color.FromArgb(15, 23, 42),
            Padding = new Padding(16, 12, 16, 12)
        };

        var flow = new FlowLayoutPanel
        {
            Dock = DockStyle.Left,
            AutoSize = true,
            WrapContents = false,
            BackColor = Color.Transparent
        };

        var btnNewOrder = CreateActionButton("Yeni Sipariş", Color.FromArgb(2, 132, 199));
        btnNewOrder.Click += async (_, _) =>
        {
            using var frm = new NewOrderForm();
            if (frm.ShowDialog(this) == DialogResult.OK)
            {
                await LoadOrdersAsync();
            }
        };

        var btnScan = CreateActionButton("Barkod Okut", Color.FromArgb(79, 70, 229));
        btnScan.Click += async (_, _) =>
        {
            using var frm = new ScanStageForm();
            frm.ShowDialog(this);
            await LoadOrdersAsync();
        };

        var btnReport = CreateActionButton("Gün Sonu Raporu", Color.FromArgb(16, 185, 129));
        btnReport.Click += (_, _) =>
        {
            using var frm = new DailyReportForm();
            frm.ShowDialog(this);
        };

        var btnRefresh = CreateActionButton("Listeyi Yenile", Color.FromArgb(71, 85, 105));
        btnRefresh.Click += async (_, _) => await LoadOrdersAsync();

        flow.Controls.AddRange(new Control[] { btnNewOrder, btnScan, btnReport, btnRefresh });

        var userPanel = new Panel
        {
            Dock = DockStyle.Right,
            Width = 280,
            BackColor = Color.Transparent
        };
        userPanel.Controls.Add(new Label
        {
            Text = $"Personel: {ApiClient.CurrentUser?.full_name ?? "Kullanıcı"} ({ApiClient.CurrentUser?.role ?? "admin"})",
            ForeColor = Color.FromArgb(226, 232, 240),
            Dock = DockStyle.Fill,
            TextAlign = ContentAlignment.MiddleRight,
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        });

        topBar.Controls.Add(flow);
        topBar.Controls.Add(userPanel);

        // Sub toolbar for selected order actions
        var actionBar = new Panel
        {
            Dock = DockStyle.Top,
            Height = 56,
            BackColor = Color.White,
            Padding = new Padding(16, 10, 16, 10)
        };

        var leftInfo = new FlowLayoutPanel
        {
            Dock = DockStyle.Left,
            AutoSize = true,
            BackColor = Color.Transparent
        };

        var lblTitle = new Label
        {
            Text = "Günün Siparişleri",
            Font = new Font("Segoe UI", 12F, FontStyle.Bold),
            ForeColor = Color.FromArgb(15, 23, 42),
            AutoSize = true,
            Margin = new Padding(0, 4, 16, 0)
        };

        _chkOnlyToday.Text = "Sadece Bugünün Siparişleri";
        _chkOnlyToday.Checked = true;
        _chkOnlyToday.AutoSize = true;
        _chkOnlyToday.Margin = new Padding(0, 7, 16, 0);
        _chkOnlyToday.CheckedChanged += async (_, _) => await LoadOrdersAsync();

        _lblStatusInfo.AutoSize = true;
        _lblStatusInfo.ForeColor = Color.FromArgb(100, 116, 139);
        _lblStatusInfo.Margin = new Padding(0, 7, 0, 0);

        leftInfo.Controls.AddRange(new Control[] { lblTitle, _chkOnlyToday, _lblStatusInfo });

        var rightActions = new FlowLayoutPanel
        {
            Dock = DockStyle.Right,
            AutoSize = true,
            BackColor = Color.Transparent
        };

        var btnPayment = CreateSmallButton("Ödeme Al", Color.FromArgb(5, 150, 105));
        btnPayment.Click += async (_, _) => await OpenPaymentForSelectedAsync();

        var btnPrintLabels = CreateSmallButton("Etiket Yazdır", Color.FromArgb(217, 119, 6));
        btnPrintLabels.Click += async (_, _) => await OpenLabelPrintForSelectedAsync();

        rightActions.Controls.AddRange(new Control[] { btnPayment, btnPrintLabels });

        actionBar.Controls.Add(leftInfo);
        actionBar.Controls.Add(rightActions);

        // DataGridView
        _grid.Dock = DockStyle.Fill;
        _grid.BackgroundColor = Color.White;
        _grid.BorderStyle = BorderStyle.None;
        _grid.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        _grid.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        _grid.MultiSelect = false;
        _grid.ReadOnly = true;
        _grid.AllowUserToAddRows = false;
        _grid.RowHeadersVisible = false;
        _grid.RowTemplate.Height = 38;
        _grid.ColumnHeadersHeight = 40;
        _grid.EnableHeadersVisualStyles = false;
        _grid.ColumnHeadersDefaultCellStyle.BackColor = Color.FromArgb(241, 245, 249);
        _grid.ColumnHeadersDefaultCellStyle.ForeColor = Color.FromArgb(51, 65, 85);
        _grid.ColumnHeadersDefaultCellStyle.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);

        _grid.Columns.Add("order_no", "Sipariş No");
        _grid.Columns.Add("customer", "Müşteri");
        _grid.Columns.Add("phone", "Telefon");
        _grid.Columns.Add("items_count", "Parça");
        _grid.Columns.Add("status", "Durum");
        _grid.Columns.Add("delivery_type", "Teslimat");
        _grid.Columns.Add("promised_date", "Termin");
        _grid.Columns.Add("total_amount", "Toplam (₺)");
        _grid.Columns.Add("remaining", "Kalan (₺)");

        Controls.Add(_grid);
        Controls.Add(actionBar);
        Controls.Add(topBar);
    }

    private static Button CreateActionButton(string text, Color backColor)
    {
        return new Button
        {
            Text = text,
            BackColor = backColor,
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            FlatAppearance = { BorderSize = 0 },
            Font = new Font("Segoe UI", 10F, FontStyle.Bold),
            Size = new Size(158, 46),
            Margin = new Padding(0, 0, 10, 0),
            Cursor = Cursors.Hand
        };
    }

    private static Button CreateSmallButton(string text, Color backColor)
    {
        return new Button
        {
            Text = text,
            BackColor = backColor,
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            FlatAppearance = { BorderSize = 0 },
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold),
            Size = new Size(138, 34),
            Margin = new Padding(8, 0, 0, 0),
            Cursor = Cursors.Hand
        };
    }

    private async Task LoadOrdersAsync()
    {
        try
        {
            string? dateParam = _chkOnlyToday.Checked ? DateTime.Now.ToString("yyyy-MM-dd") : null;
            _orders = await ApiClient.GetOrdersAsync(date: dateParam);

            _grid.Rows.Clear();
            foreach (var o in _orders)
            {
                decimal remaining = Math.Max(0, o.total_amount - o.paid_amount);
                int rowIndex = _grid.Rows.Add(
                    o.order_no,
                    o.customer?.full_name ?? "-",
                    o.customer?.phone ?? "-",
                    $"{o.items.Count} kalem",
                    StageHelper.GetLabel(o.status),
                    o.delivery_type == "kurye" ? "Kurye" : "Şubeden",
                    o.promised_date.ToLocalTime().ToString("dd.MM.yyyy"),
                    o.total_amount.ToString("N2"),
                    remaining.ToString("N2")
                );

                var row = _grid.Rows[rowIndex];
                row.Tag = o;
                row.DefaultCellStyle.BackColor = StageHelper.GetRowColor(o.status);
                row.DefaultCellStyle.SelectionBackColor = Color.FromArgb(14, 165, 233);
                row.DefaultCellStyle.SelectionForeColor = Color.White;
            }

            _lblStatusInfo.Text = $"Toplam {_orders.Count} sipariş listeleniyor.";
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Siparişler yüklenirken hata: {ex.Message}", "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private OrderDto? GetSelectedOrder()
    {
        if (_grid.SelectedRows.Count == 0) return null;
        return _grid.SelectedRows[0].Tag as OrderDto;
    }

    private async Task OpenPaymentForSelectedAsync()
    {
        var selected = GetSelectedOrder();
        if (selected == null)
        {
            MessageBox.Show("Lütfen listeden bir sipariş seçiniz.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        using var frm = new PaymentForm(selected);
        if (frm.ShowDialog(this) == DialogResult.OK)
        {
            await LoadOrdersAsync();
        }
    }

    private async Task OpenLabelPrintForSelectedAsync()
    {
        var selected = GetSelectedOrder();
        if (selected == null)
        {
            MessageBox.Show("Lütfen listeden bir sipariş seçiniz.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        var fullOrder = await ApiClient.GetOrderByIdAsync(selected.id);
        using var frm = new LabelPrintForm(fullOrder);
        frm.ShowDialog(this);
    }
}

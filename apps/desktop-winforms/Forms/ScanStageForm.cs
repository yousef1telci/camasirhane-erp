using CamasirhaneErp.Models;
using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class ScanStageForm : Form
{
    private readonly TextBox _txtBarcode = new();
    private readonly Label _lblOrderNo = new();
    private readonly Label _lblCustomer = new();
    private readonly Label _lblItem = new();
    private readonly Label _lblCurrentStatus = new();
    private readonly Button _btnNextStage = new();
    private readonly DataGridView _logGrid = new();

    private BarcodeLookupDto? _currentLookup;

    public ScanStageForm()
    {
        Text = "Barkod Okut & Aşama Güncelle";
        StartPosition = FormStartPosition.CenterParent;
        ClientSize = new Size(820, 560);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 9.5F);

        BuildUi();
        Shown += (_, _) => _txtBarcode.Focus();
    }

    private void BuildUi()
    {
        var grpInput = new GroupBox
        {
            Text = "Barkod Okuyucu / Manuel Giriş (Enter)",
            Location = new Point(16, 14),
            Size = new Size(788, 86),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };

        _txtBarcode.Location = new Point(16, 36);
        _txtBarcode.Size = new Size(580, 32);
        _txtBarcode.Font = new Font("Consolas", 12F, FontStyle.Bold);
        _txtBarcode.PlaceholderText = "Örn: SP-2026-00003-01";
        _txtBarcode.KeyDown += async (_, e) =>
        {
            if (e.KeyCode == Keys.Enter)
            {
                e.SuppressKeyPress = true;
                await LookupBarcodeAsync();
            }
        };

        var btnLookup = new Button
        {
            Text = "Barkod Sorgula",
            Location = new Point(608, 34),
            Size = new Size(162, 34),
            BackColor = Color.FromArgb(2, 132, 199),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat
        };
        btnLookup.Click += async (_, _) => await LookupBarcodeAsync();

        grpInput.Controls.AddRange(new Control[] { _txtBarcode, btnLookup });

        var grpInfo = new GroupBox
        {
            Text = "Okunan Parça ve Sipariş Bilgisi",
            Location = new Point(16, 112),
            Size = new Size(788, 170),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };

        _lblOrderNo.Location = new Point(16, 30);
        _lblOrderNo.Size = new Size(360, 24);
        _lblOrderNo.Text = "Sipariş No: -";

        _lblCustomer.Location = new Point(390, 30);
        _lblCustomer.Size = new Size(380, 24);
        _lblCustomer.Text = "Müşteri: -";

        _lblItem.Location = new Point(16, 60);
        _lblItem.Size = new Size(460, 24);
        _lblItem.Text = "Parça: -";

        _lblCurrentStatus.Location = new Point(490, 60);
        _lblCurrentStatus.Size = new Size(280, 24);
        _lblCurrentStatus.ForeColor = Color.FromArgb(2, 132, 199);
        _lblCurrentStatus.Text = "Mevcut Durum: -";

        _btnNextStage.Text = "Sonraki Aşamaya Geç";
        _btnNextStage.Location = new Point(16, 102);
        _btnNextStage.Size = new Size(230, 44);
        _btnNextStage.BackColor = Color.FromArgb(5, 150, 105);
        _btnNextStage.ForeColor = Color.White;
        _btnNextStage.FlatStyle = FlatStyle.Flat;
        _btnNextStage.Enabled = false;
        _btnNextStage.Click += async (_, _) =>
        {
            if (_currentLookup == null) return;
            var next = StageHelper.GetNextStage(_currentLookup.order.status);
            if (next != null) await UpdateStageAsync(next);
        };

        var stageFlow = new FlowLayoutPanel
        {
            Location = new Point(258, 102),
            Size = new Size(516, 46),
            BackColor = Color.Transparent
        };

        foreach (var st in new[] { "yikamada", "utude", "hazir", "teslim_edildi" })
        {
            var btn = new Button
            {
                Text = StageHelper.GetLabel(st),
                Size = new Size(122, 42),
                BackColor = Color.FromArgb(51, 65, 85),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9F, FontStyle.Bold),
                Margin = new Padding(0, 0, 6, 0)
            };
            btn.Click += async (_, _) => await UpdateStageAsync(st);
            stageFlow.Controls.Add(btn);
        }

        grpInfo.Controls.AddRange(new Control[]
        {
            _lblOrderNo, _lblCustomer, _lblItem, _lblCurrentStatus, _btnNextStage, stageFlow
        });

        var lblLogTitle = new Label
        {
            Text = "Oturum Tarama Günlüğü",
            Location = new Point(16, 294),
            AutoSize = true,
            Font = new Font("Segoe UI", 10F, FontStyle.Bold)
        };

        _logGrid.Location = new Point(16, 320);
        _logGrid.Size = new Size(788, 224);
        _logGrid.BackgroundColor = Color.White;
        _logGrid.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        _logGrid.ReadOnly = true;
        _logGrid.AllowUserToAddRows = false;
        _logGrid.RowHeadersVisible = false;
        _logGrid.Columns.Add("time", "Saat");
        _logGrid.Columns.Add("barcode", "Barkod");
        _logGrid.Columns.Add("order_no", "Sipariş No");
        _logGrid.Columns.Add("item", "Parça");
        _logGrid.Columns.Add("action", "İşlem / Yeni Durum");

        Controls.AddRange(new Control[] { grpInput, grpInfo, lblLogTitle, _logGrid });
    }

    private async Task LookupBarcodeAsync()
    {
        string code = _txtBarcode.Text.Trim();
        if (string.IsNullOrEmpty(code)) return;

        try
        {
            _currentLookup = await ApiClient.LookupBarcodeAsync(code);
            DisplayLookup();
        }
        catch (Exception ex)
        {
            _currentLookup = null;
            _btnNextStage.Enabled = false;
            MessageBox.Show(ex.Message, "Barkod Bulunamadı", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private void DisplayLookup()
    {
        if (_currentLookup == null) return;
        _lblOrderNo.Text = $"Sipariş No: {_currentLookup.order.order_no}";
        _lblCustomer.Text = $"Müşteri: {_currentLookup.order.customer?.full_name ?? "-"}";
        _lblItem.Text = $"Parça: {_currentLookup.item.item_name} ({_currentLookup.item.barcode})";
        _lblCurrentStatus.Text = $"Mevcut Durum: {StageHelper.GetLabel(_currentLookup.order.status)}";

        var next = StageHelper.GetNextStage(_currentLookup.order.status);
        if (next != null)
        {
            _btnNextStage.Text = $"İlerlet → {StageHelper.GetLabel(next)}";
            _btnNextStage.Enabled = true;
        }
        else
        {
            _btnNextStage.Text = "Teslim Edildi (Son Aşama)";
            _btnNextStage.Enabled = false;
        }
    }

    private async Task UpdateStageAsync(string targetStatus)
    {
        if (_currentLookup == null)
        {
            MessageBox.Show("Önce bir barkod okutunuz.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        try
        {
            var updatedOrder = await ApiClient.UpdateOrderStatusByBarcodeAsync(_currentLookup.item.barcode, targetStatus);
            _currentLookup.order = updatedOrder;
            DisplayLookup();

            _logGrid.Rows.Insert(
                0,
                DateTime.Now.ToString("HH:mm:ss"),
                _currentLookup.item.barcode,
                updatedOrder.order_no,
                _currentLookup.item.item_name,
                StageHelper.GetLabel(updatedOrder.status)
            );

            _txtBarcode.Clear();
            _txtBarcode.Focus();
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message, "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}

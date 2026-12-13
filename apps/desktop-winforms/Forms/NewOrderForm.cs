using CamasirhaneErp.Models;
using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class NewOrderForm : Form
{
    private class CartEntry
    {
        public string service_id { get; set; } = string.Empty;
        public string item_name { get; set; } = string.Empty;
        public decimal quantity { get; set; }
        public decimal unit_price { get; set; }
        public decimal line_total { get; set; }
        public string notes { get; set; } = string.Empty;
    }

    private readonly TextBox _txtCustomerSearch = new();
    private readonly ComboBox _cmbCustomers = new();
    private readonly ComboBox _cmbDelivery = new();
    private readonly DateTimePicker _dtPromised = new();
    private readonly ComboBox _cmbServices = new();
    private readonly NumericUpDown _numQty = new();
    private readonly TextBox _txtNotes = new();
    private readonly DataGridView _cartGrid = new();
    private readonly Label _lblTotal = new();
    private readonly Button _btnSave = new();

    private List<CustomerDto> _allCustomers = new();
    private List<ServiceDto> _services = new();
    private readonly List<CartEntry> _cart = new();

    public NewOrderForm()
    {
        Text = "Yeni Sipariş Oluştur";
        StartPosition = FormStartPosition.CenterParent;
        ClientSize = new Size(860, 620);
        MinimumSize = new Size(820, 580);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 9.5F);

        BuildUi();
        Load += async (_, _) => await LoadDataAsync();
    }

    private void BuildUi()
    {
        // Customer Section
        var grpCustomer = new GroupBox
        {
            Text = "1. Müşteri & Teslimat Bilgileri",
            Location = new Point(16, 14),
            Size = new Size(828, 125),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };

        grpCustomer.Controls.Add(new Label { Text = "Ara:", Location = new Point(14, 30), AutoSize = true, Font = new Font("Segoe UI", 9F) });
        _txtCustomerSearch.Location = new Point(52, 26);
        _txtCustomerSearch.Size = new Size(170, 26);
        _txtCustomerSearch.PlaceholderText = "Ad veya telefon...";
        _txtCustomerSearch.TextChanged += (_, _) => FilterCustomers();

        _cmbCustomers.Location = new Point(232, 26);
        _cmbCustomers.Size = new Size(410, 28);
        _cmbCustomers.DropDownStyle = ComboBoxStyle.DropDownList;

        var btnNewCustomer = new Button
        {
            Text = "+ Yeni Müşteri",
            Location = new Point(654, 24),
            Size = new Size(156, 30),
            BackColor = Color.FromArgb(14, 165, 233),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat
        };
        btnNewCustomer.Click += (_, _) =>
        {
            using var dlg = new QuickCustomerDialog();
            if (dlg.ShowDialog(this) == DialogResult.OK && dlg.CreatedCustomer != null)
            {
                _allCustomers.Add(dlg.CreatedCustomer);
                FilterCustomers(dlg.CreatedCustomer.id);
            }
        };

        grpCustomer.Controls.Add(new Label { Text = "Teslimat:", Location = new Point(14, 76), AutoSize = true, Font = new Font("Segoe UI", 9F) });
        _cmbDelivery.Location = new Point(82, 72);
        _cmbDelivery.Size = new Size(180, 28);
        _cmbDelivery.DropDownStyle = ComboBoxStyle.DropDownList;
        _cmbDelivery.Items.AddRange(new object[] { "subeden - Şubeden Teslim", "kurye - Kurye Teslimat" });
        _cmbDelivery.SelectedIndex = 0;

        grpCustomer.Controls.Add(new Label { Text = "Termin Tarihi:", Location = new Point(290, 76), AutoSize = true, Font = new Font("Segoe UI", 9F) });
        _dtPromised.Location = new Point(386, 72);
        _dtPromised.Size = new Size(200, 28);
        _dtPromised.Format = DateTimePickerFormat.Short;
        _dtPromised.Value = DateTime.Now.AddDays(2);

        grpCustomer.Controls.AddRange(new Control[] { _txtCustomerSearch, _cmbCustomers, btnNewCustomer, _cmbDelivery, _dtPromised });

        // Service Add Section
        var grpService = new GroupBox
        {
            Text = "2. Hizmet / Parça Ekle",
            Location = new Point(16, 148),
            Size = new Size(828, 92),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };

        _cmbServices.Location = new Point(14, 42);
        _cmbServices.Size = new Size(320, 28);
        _cmbServices.DropDownStyle = ComboBoxStyle.DropDownList;

        _numQty.Location = new Point(346, 42);
        _numQty.Size = new Size(80, 28);
        _numQty.Minimum = 0.5M;
        _numQty.Maximum = 100M;
        _numQty.DecimalPlaces = 1;
        _numQty.Increment = 1M;
        _numQty.Value = 1M;

        _txtNotes.Location = new Point(438, 42);
        _txtNotes.Size = new Size(230, 28);
        _txtNotes.PlaceholderText = "Leke / özel not...";

        var btnAddCart = new Button
        {
            Text = "Sepete Ekle",
            Location = new Point(680, 38),
            Size = new Size(132, 34),
            BackColor = Color.FromArgb(15, 23, 42),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat
        };
        btnAddCart.Click += (_, _) => AddToCart();

        grpService.Controls.Add(new Label { Text = "Hizmet", Location = new Point(14, 22), AutoSize = true, Font = new Font("Segoe UI", 8.5F) });
        grpService.Controls.Add(new Label { Text = "Miktar", Location = new Point(346, 22), AutoSize = true, Font = new Font("Segoe UI", 8.5F) });
        grpService.Controls.Add(new Label { Text = "Notlar", Location = new Point(438, 22), AutoSize = true, Font = new Font("Segoe UI", 8.5F) });
        grpService.Controls.AddRange(new Control[] { _cmbServices, _numQty, _txtNotes, btnAddCart });

        // Cart Grid
        _cartGrid.Location = new Point(16, 252);
        _cartGrid.Size = new Size(828, 275);
        _cartGrid.BackgroundColor = Color.White;
        _cartGrid.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        _cartGrid.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        _cartGrid.ReadOnly = true;
        _cartGrid.AllowUserToAddRows = false;
        _cartGrid.RowHeadersVisible = false;
        _cartGrid.Columns.Add("item_name", "Hizmet");
        _cartGrid.Columns.Add("quantity", "Miktar");
        _cartGrid.Columns.Add("unit_price", "Birim Fiyat (₺)");
        _cartGrid.Columns.Add("line_total", "Toplam (₺)");
        _cartGrid.Columns.Add("notes", "Not");

        var btnRemoveItem = new Button
        {
            Text = "Seçili Kalemi Sil",
            Location = new Point(16, 545),
            Size = new Size(150, 40),
            BackColor = Color.FromArgb(225, 29, 72),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };
        btnRemoveItem.Click += (_, _) => RemoveSelectedCartItem();

        _lblTotal.Location = new Point(360, 550);
        _lblTotal.Size = new Size(260, 32);
        _lblTotal.TextAlign = ContentAlignment.MiddleRight;
        _lblTotal.Font = new Font("Segoe UI", 14F, FontStyle.Bold);
        _lblTotal.ForeColor = Color.FromArgb(2, 132, 199);
        _lblTotal.Text = "Toplam: 0,00 ₺";

        _btnSave.Text = "Siparişi Kaydet & Etiket Bas";
        _btnSave.Location = new Point(632, 542);
        _btnSave.Size = new Size(212, 46);
        _btnSave.BackColor = Color.FromArgb(5, 150, 105);
        _btnSave.ForeColor = Color.White;
        _btnSave.FlatStyle = FlatStyle.Flat;
        _btnSave.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
        _btnSave.Click += async (_, _) => await SaveOrderAsync();

        Controls.AddRange(new Control[] { grpCustomer, grpService, _cartGrid, btnRemoveItem, _lblTotal, _btnSave });
    }

    private async Task LoadDataAsync()
    {
        try
        {
            _allCustomers = await ApiClient.GetCustomersAsync();
            _services = await ApiClient.GetActiveServicesAsync();

            FilterCustomers();
            _cmbServices.DataSource = _services;
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Veriler yüklenemedi: {ex.Message}", "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private void FilterCustomers(string? selectId = null)
    {
        string q = _txtCustomerSearch.Text.Trim().ToLowerInvariant();
        var filtered = string.IsNullOrEmpty(q)
            ? _allCustomers.ToList()
            : _allCustomers.Where(c => c.full_name.ToLowerInvariant().Contains(q) || c.phone.ToLowerInvariant().Contains(q)).ToList();

        _cmbCustomers.DataSource = filtered;
        if (!string.IsNullOrEmpty(selectId))
        {
            var found = filtered.FirstOrDefault(c => c.id == selectId);
            if (found != null) _cmbCustomers.SelectedItem = found;
        }
    }

    private void AddToCart()
    {
        if (_cmbServices.SelectedItem is not ServiceDto svc) return;
        decimal qty = _numQty.Value;
        decimal lineTotal = Math.Round(svc.price * qty, 2);

        _cart.Add(new CartEntry
        {
            service_id = svc.id,
            item_name = svc.name,
            quantity = qty,
            unit_price = svc.price,
            line_total = lineTotal,
            notes = _txtNotes.Text.Trim()
        });

        _numQty.Value = 1M;
        _txtNotes.Text = string.Empty;
        RefreshCartGrid();
    }

    private void RemoveSelectedCartItem()
    {
        if (_cartGrid.SelectedRows.Count == 0) return;
        int idx = _cartGrid.SelectedRows[0].Index;
        if (idx >= 0 && idx < _cart.Count)
        {
            _cart.RemoveAt(idx);
            RefreshCartGrid();
        }
    }

    private void RefreshCartGrid()
    {
        _cartGrid.Rows.Clear();
        decimal total = 0;
        foreach (var item in _cart)
        {
            _cartGrid.Rows.Add(
                item.item_name,
                item.quantity.ToString("N1"),
                item.unit_price.ToString("N2"),
                item.line_total.ToString("N2"),
                item.notes
            );
            total += item.line_total;
        }
        _lblTotal.Text = $"Toplam: {total:N2} ₺";
    }

    private async Task SaveOrderAsync()
    {
        if (_cmbCustomers.SelectedItem is not CustomerDto customer)
        {
            MessageBox.Show("Lütfen müşteri seçiniz.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        if (_cart.Count == 0)
        {
            MessageBox.Show("Sepete en az bir parça ekleyiniz.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        _btnSave.Enabled = false;
        try
        {
            string deliveryType = _cmbDelivery.SelectedIndex == 1 ? "kurye" : "subeden";
            var payloadItems = _cart.Select(c => new
            {
                service_id = c.service_id,
                quantity = c.quantity,
                notes = c.notes
            }).ToList();

            var createdOrder = await ApiClient.CreateOrderAsync(
                customer.id,
                deliveryType,
                _dtPromised.Value,
                payloadItems
            );

            MessageBox.Show(
                $"Sipariş {createdOrder.order_no} başarıyla oluşturuldu!\nEtiket önizleme ekranı açılıyor...",
                "Başarılı",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information
            );

            using var labelForm = new LabelPrintForm(createdOrder);
            labelForm.ShowDialog(this);

            DialogResult = DialogResult.OK;
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message, "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
        finally
        {
            _btnSave.Enabled = true;
        }
    }
}

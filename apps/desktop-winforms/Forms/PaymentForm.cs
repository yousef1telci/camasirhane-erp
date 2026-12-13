using CamasirhaneErp.Models;
using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class PaymentForm : Form
{
    private readonly OrderDto _order;
    private readonly NumericUpDown _numAmount = new();
    private readonly ComboBox _cmbMethod = new();
    private readonly Button _btnSave = new();

    public PaymentForm(OrderDto order)
    {
        _order = order;
        Text = $"Ödeme Tahsilatı - {order.order_no}";
        StartPosition = FormStartPosition.CenterParent;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        MinimizeBox = false;
        ClientSize = new Size(400, 310);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 9.5F);

        decimal remaining = Math.Max(0, order.total_amount - order.paid_amount);

        Controls.Add(new Label
        {
            Text = $"Sipariş: {order.order_no}\nMüşteri: {order.customer?.full_name ?? "-"}",
            Location = new Point(20, 16),
            Size = new Size(360, 44),
            Font = new Font("Segoe UI", 10F, FontStyle.Bold)
        });

        Controls.Add(new Label
        {
            Text = $"Toplam: {order.total_amount:N2} ₺  |  Ödenen: {order.paid_amount:N2} ₺  |  Kalan: {remaining:N2} ₺",
            Location = new Point(20, 68),
            Size = new Size(360, 26),
            ForeColor = Color.FromArgb(180, 83, 9),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        });

        Controls.Add(new Label { Text = "Tahsil Edilecek Tutar (₺)", Location = new Point(20, 110), AutoSize = true });
        _numAmount.Location = new Point(20, 134);
        _numAmount.Size = new Size(360, 30);
        _numAmount.DecimalPlaces = 2;
        _numAmount.Minimum = 0.01M;
        _numAmount.Maximum = Math.Max(0.01M, remaining);
        _numAmount.Value = Math.Max(0.01M, remaining);

        Controls.Add(new Label { Text = "Ödeme Yöntemi", Location = new Point(20, 174), AutoSize = true });
        _cmbMethod.Location = new Point(20, 198);
        _cmbMethod.Size = new Size(360, 30);
        _cmbMethod.DropDownStyle = ComboBoxStyle.DropDownList;
        _cmbMethod.Items.AddRange(new object[] { "Nakit", "Kredi Kartı", "Havale" });
        _cmbMethod.SelectedIndex = 0;

        _btnSave.Text = "Tahsilatı Kaydet";
        _btnSave.Location = new Point(20, 246);
        _btnSave.Size = new Size(360, 42);
        _btnSave.BackColor = Color.FromArgb(5, 150, 105);
        _btnSave.ForeColor = Color.White;
        _btnSave.FlatStyle = FlatStyle.Flat;
        _btnSave.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
        _btnSave.Enabled = remaining > 0;
        _btnSave.Click += async (_, _) => await SavePaymentAsync();

        Controls.AddRange(new Control[] { _numAmount, _cmbMethod, _btnSave });
    }

    private async Task SavePaymentAsync()
    {
        _btnSave.Enabled = false;
        try
        {
            string method = _cmbMethod.SelectedItem?.ToString() ?? "Nakit";
            await ApiClient.AddPaymentAsync(_order.id, _numAmount.Value, method);
            MessageBox.Show("Tahsilat başarıyla kaydedildi.", "Başarılı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            DialogResult = DialogResult.OK;
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message, "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
            _btnSave.Enabled = true;
        }
    }
}

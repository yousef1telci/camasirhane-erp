using CamasirhaneErp.Models;
using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class QuickCustomerDialog : Form
{
    private readonly TextBox _txtName = new();
    private readonly TextBox _txtPhone = new();
    private readonly TextBox _txtDistrict = new();
    private readonly TextBox _txtAddress = new();
    private readonly Button _btnSave = new();

    public CustomerDto? CreatedCustomer { get; private set; }

    public QuickCustomerDialog()
    {
        Text = "Yeni Müşteri Ekle";
        StartPosition = FormStartPosition.CenterParent;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        MinimizeBox = false;
        ClientSize = new Size(380, 300);
        Font = new Font("Segoe UI", 9.5F);

        int y = 20;
        AddField("Ad Soyad *", _txtName, ref y);
        AddField("Telefon *", _txtPhone, ref y);
        AddField("İlçe", _txtDistrict, ref y);
        AddField("Adres", _txtAddress, ref y);

        _btnSave.Text = "Müşteriyi Kaydet";
        _btnSave.Location = new Point(20, y + 6);
        _btnSave.Size = new Size(340, 36);
        _btnSave.BackColor = Color.FromArgb(2, 132, 199);
        _btnSave.ForeColor = Color.White;
        _btnSave.FlatStyle = FlatStyle.Flat;
        _btnSave.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
        _btnSave.Click += async (_, _) => await SaveAsync();
        Controls.Add(_btnSave);
    }

    private void AddField(string label, TextBox tb, ref int y)
    {
        Controls.Add(new Label { Text = label, Location = new Point(20, y), AutoSize = true });
        tb.Location = new Point(20, y + 20);
        tb.Size = new Size(340, 26);
        Controls.Add(tb);
        y += 56;
    }

    private async Task SaveAsync()
    {
        if (string.IsNullOrWhiteSpace(_txtName.Text) || string.IsNullOrWhiteSpace(_txtPhone.Text))
        {
            MessageBox.Show("Ad soyad ve telefon zorunludur.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        _btnSave.Enabled = false;
        try
        {
            CreatedCustomer = await ApiClient.CreateCustomerAsync(
                _txtName.Text.Trim(),
                _txtPhone.Text.Trim(),
                _txtDistrict.Text.Trim(),
                _txtAddress.Text.Trim()
            );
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

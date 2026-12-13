using CamasirhaneErp.Services;

namespace CamasirhaneErp.Forms;

public class LoginForm : Form
{
    private readonly TextBox _txtUsername = new();
    private readonly TextBox _txtPassword = new();
    private readonly Button _btnLogin = new();
    private readonly Button _btnDemoAdmin = new();
    private readonly Button _btnDemoKasiyer = new();
    private readonly Label _lblError = new();

    public LoginForm()
    {
        Text = "Çamaşırhane & Kuru Temizleme ERP - Giriş";
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        ClientSize = new Size(420, 360);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 10F);

        var header = new Panel
        {
            Dock = DockStyle.Top,
            Height = 82,
            BackColor = Color.FromArgb(2, 132, 199)
        };
        header.Controls.Add(new Label
        {
            Text = "ÇAMAŞIRHANE & KURU TEMİZLEME ERP",
            ForeColor = Color.White,
            Font = new Font("Segoe UI", 12.5F, FontStyle.Bold),
            AutoSize = false,
            TextAlign = ContentAlignment.MiddleCenter,
            Dock = DockStyle.Top,
            Height = 46
        });
        header.Controls.Add(new Label
        {
            Text = "Kasiyer & Yönetici Masaüstü Terminali",
            ForeColor = Color.FromArgb(224, 242, 254),
            Font = new Font("Segoe UI", 9.5F),
            AutoSize = false,
            TextAlign = ContentAlignment.TopCenter,
            Dock = DockStyle.Fill
        });
        Controls.Add(header);

        var lblUser = new Label
        {
            Text = "Kullanıcı Adı",
            Location = new Point(36, 102),
            AutoSize = true,
            ForeColor = Color.FromArgb(51, 65, 85),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };
        _txtUsername.Location = new Point(36, 126);
        _txtUsername.Size = new Size(348, 30);

        var lblPass = new Label
        {
            Text = "Şifre",
            Location = new Point(36, 168),
            AutoSize = true,
            ForeColor = Color.FromArgb(51, 65, 85),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };
        _txtPassword.Location = new Point(36, 192);
        _txtPassword.Size = new Size(348, 30);
        _txtPassword.UseSystemPasswordChar = true;

        _lblError.Location = new Point(36, 228);
        _lblError.Size = new Size(348, 22);
        _lblError.ForeColor = Color.Crimson;
        _lblError.Font = new Font("Segoe UI", 9F);

        _btnLogin.Text = "Giriş Yap";
        _btnLogin.Location = new Point(36, 256);
        _btnLogin.Size = new Size(348, 40);
        _btnLogin.BackColor = Color.FromArgb(2, 132, 199);
        _btnLogin.ForeColor = Color.White;
        _btnLogin.FlatStyle = FlatStyle.Flat;
        _btnLogin.FlatAppearance.BorderSize = 0;
        _btnLogin.Font = new Font("Segoe UI", 10.5F, FontStyle.Bold);
        _btnLogin.Cursor = Cursors.Hand;
        _btnLogin.Click += async (_, _) => await HandleLoginAsync();

        _btnDemoAdmin.Text = "Admin Doldur";
        _btnDemoAdmin.Location = new Point(36, 308);
        _btnDemoAdmin.Size = new Size(168, 32);
        _btnDemoAdmin.BackColor = Color.FromArgb(254, 243, 199);
        _btnDemoAdmin.ForeColor = Color.FromArgb(146, 64, 14);
        _btnDemoAdmin.FlatStyle = FlatStyle.Flat;
        _btnDemoAdmin.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
        _btnDemoAdmin.Click += (_, _) =>
        {
            _txtUsername.Text = "admin";
            _txtPassword.Text = "123456";
        };

        _btnDemoKasiyer.Text = "Kasiyer Doldur";
        _btnDemoKasiyer.Location = new Point(216, 308);
        _btnDemoKasiyer.Size = new Size(168, 32);
        _btnDemoKasiyer.BackColor = Color.FromArgb(226, 232, 240);
        _btnDemoKasiyer.ForeColor = Color.FromArgb(30, 41, 59);
        _btnDemoKasiyer.FlatStyle = FlatStyle.Flat;
        _btnDemoKasiyer.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
        _btnDemoKasiyer.Click += (_, _) =>
        {
            _txtUsername.Text = "kasiyer1";
            _txtPassword.Text = "123456";
        };

        Controls.AddRange(new Control[]
        {
            lblUser, _txtUsername, lblPass, _txtPassword, _lblError, _btnLogin, _btnDemoAdmin, _btnDemoKasiyer
        });

        AcceptButton = _btnLogin;
    }

    private async Task HandleLoginAsync()
    {
        _lblError.Text = string.Empty;
        _btnLogin.Enabled = false;
        try
        {
            await ApiClient.LoginAsync(_txtUsername.Text.Trim(), _txtPassword.Text);
            DialogResult = DialogResult.OK;
            Close();
        }
        catch (Exception ex)
        {
            _lblError.Text = ex.Message;
        }
        finally
        {
            _btnLogin.Enabled = true;
        }
    }
}

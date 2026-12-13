using System.Drawing.Imaging;
using System.Drawing.Printing;
using System.Runtime.InteropServices;
using CamasirhaneErp.Models;
using ZXing;
using ZXing.Common;

namespace CamasirhaneErp.Forms;

public class LabelPrintForm : Form
{
    private readonly OrderDto _order;
    private readonly ListBox _lstItems = new();
    private readonly PictureBox _picPreview = new();
    private int _printIndex = 0;

    public LabelPrintForm(OrderDto order)
    {
        _order = order;
        Text = $"Etiket Yazdır - {order.order_no} (60x40 mm)";
        StartPosition = FormStartPosition.CenterParent;
        ClientSize = new Size(640, 420);
        BackColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 9.5F);

        BuildUi();
        Shown += (_, _) => OpenPrintPreview();
    }

    private void BuildUi()
    {
        var lblHeader = new Label
        {
            Text = $"Sipariş: {_order.order_no} | Müşteri: {_order.customer?.full_name ?? "-"} | {_order.items.Count} Adet Etiket",
            Dock = DockStyle.Top,
            Height = 44,
            BackColor = Color.FromArgb(15, 23, 42),
            ForeColor = Color.White,
            Font = new Font("Segoe UI", 10F, FontStyle.Bold),
            TextAlign = ContentAlignment.MiddleLeft,
            Padding = new Padding(14, 0, 0, 0)
        };

        _lstItems.Location = new Point(16, 60);
        _lstItems.Size = new Size(270, 280);
        foreach (var item in _order.items)
        {
            _lstItems.Items.Add($"{item.barcode} | {item.item_name}");
        }
        _lstItems.SelectedIndexChanged += (_, _) => UpdateBarcodePreview();

        _picPreview.Location = new Point(304, 60);
        _picPreview.Size = new Size(320, 220);
        _picPreview.BackColor = Color.White;
        _picPreview.BorderStyle = BorderStyle.FixedSingle;
        _picPreview.SizeMode = PictureBoxSizeMode.Zoom;

        var btnPreview = new Button
        {
            Text = "60x40 mm Baskı Önizleme (PrintPreviewDialog)",
            Location = new Point(304, 294),
            Size = new Size(320, 46),
            BackColor = Color.FromArgb(2, 132, 199),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = new Font("Segoe UI", 10F, FontStyle.Bold),
            Cursor = Cursors.Hand
        };
        btnPreview.Click += (_, _) => OpenPrintPreview();

        var btnClose = new Button
        {
            Text = "Kapat",
            Location = new Point(504, 358),
            Size = new Size(120, 38),
            BackColor = Color.FromArgb(100, 116, 139),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat
        };
        btnClose.Click += (_, _) => Close();

        Controls.AddRange(new Control[] { lblHeader, _lstItems, _picPreview, btnPreview, btnClose });

        if (_lstItems.Items.Count > 0)
        {
            _lstItems.SelectedIndex = 0;
        }
    }

    private void UpdateBarcodePreview()
    {
        if (_lstItems.SelectedIndex < 0 || _lstItems.SelectedIndex >= _order.items.Count) return;
        var item = _order.items[_lstItems.SelectedIndex];
        _picPreview.Image?.Dispose();
        _picPreview.Image = RenderLabelBitmap(item, 472, 314);
    }

    private static Bitmap GenerateCode128Bitmap(string text, int width, int height)
    {
        var writer = new BarcodeWriterPixelData
        {
            Format = BarcodeFormat.CODE_128,
            Options = new EncodingOptions
            {
                Width = width,
                Height = height,
                Margin = 2,
                PureBarcode = true
            }
        };

        var pixelData = writer.Write(text);
        var bmp = new Bitmap(pixelData.Width, pixelData.Height, PixelFormat.Format32bppRgb);
        var bmpData = bmp.LockBits(
            new Rectangle(0, 0, pixelData.Width, pixelData.Height),
            ImageLockMode.WriteOnly,
            PixelFormat.Format32bppRgb
        );
        try
        {
            Marshal.Copy(pixelData.Pixels, 0, bmpData.Scan0, pixelData.Pixels.Length);
        }
        finally
        {
            bmp.UnlockBits(bmpData);
        }
        return bmp;
    }

    private Bitmap RenderLabelBitmap(OrderItemDto item, int width, int height)
    {
        var bmp = new Bitmap(width, height);
        using var g = Graphics.FromImage(bmp);
        g.Clear(Color.White);
        DrawLabel(g, new RectangleF(0, 0, width, height), item);
        return bmp;
    }

    private void DrawLabel(Graphics g, RectangleF bounds, OrderItemDto item)
    {
        float x = bounds.Left + 8;
        float y = bounds.Top + 6;
        float w = bounds.Width - 16;

        using var borderPen = new Pen(Color.Black, 1f);
        g.DrawRectangle(borderPen, bounds.Left + 2, bounds.Top + 2, bounds.Width - 4, bounds.Height - 4);

        using var titleFont = new Font("Segoe UI", 8F, FontStyle.Bold);
        using var boldFont = new Font("Segoe UI", 8.5F, FontStyle.Bold);
        using var normalFont = new Font("Segoe UI", 7.5F, FontStyle.Regular);
        using var codeFont = new Font("Consolas", 8F, FontStyle.Bold);

        g.DrawString("ÇAMAŞIRHANE ERP", titleFont, Brushes.Black, x, y);
        var orderSize = g.MeasureString(_order.order_no, titleFont);
        g.DrawString(_order.order_no, titleFont, Brushes.Black, bounds.Right - 8 - orderSize.Width, y);

        y += 16;
        g.DrawLine(Pens.Gray, x, y, bounds.Right - 8, y);
        y += 4;

        string customerName = _order.customer?.full_name ?? "Müşteri";
        g.DrawString(customerName, boldFont, Brushes.Black, new RectangleF(x, y, w, 16));
        y += 16;

        string itemText = $"{item.item_name} (x{item.quantity:0.#})";
        g.DrawString(itemText, normalFont, Brushes.Black, new RectangleF(x, y, w, 15));
        y += 17;

        int barcodeHeight = (int)Math.Max(34, bounds.Bottom - y - 34);
        using var barcodeBmp = GenerateCode128Bitmap(item.barcode, (int)Math.Max(140, w), barcodeHeight);
        g.DrawImage(barcodeBmp, x, y, w, barcodeHeight);
        y += barcodeHeight + 2;

        var sf = new StringFormat { Alignment = StringAlignment.Center };
        g.DrawString(item.barcode, codeFont, Brushes.Black, new RectangleF(x, y, w, 14), sf);
        y += 14;

        string promised = $"Termin: {_order.promised_date.ToLocalTime():dd.MM.yyyy}";
        g.DrawString(promised, normalFont, Brushes.DimGray, x, Math.Min(y, bounds.Bottom - 15));
    }

    private void OpenPrintPreview()
    {
        if (_order.items.Count == 0)
        {
            MessageBox.Show("Yazdırılacak parça bulunamadı.", "Uyarı", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        _printIndex = 0;

        using var doc = new PrintDocument();
        // 60x40 mm => 60/25.4*100 = 236, 40/25.4*100 = 157 (hundredths of an inch)
        doc.DefaultPageSettings.PaperSize = new PaperSize("Label60x40mm", 236, 157);
        doc.DefaultPageSettings.Margins = new Margins(0, 0, 0, 0);

        doc.PrintPage += (_, e) =>
        {
            if (e.Graphics == null || _printIndex >= _order.items.Count) return;

            var item = _order.items[_printIndex];
            DrawLabel(e.Graphics, new RectangleF(0, 0, 236, 157), item);

            _printIndex++;
            e.HasMorePages = _printIndex < _order.items.Count;
        };

        using var preview = new PrintPreviewDialog
        {
            Document = doc,
            Width = 760,
            Height = 560,
            StartPosition = FormStartPosition.CenterParent,
            Text = $"Etiket Baskı Önizleme (60x40 mm) - {_order.order_no}"
        };
        preview.ShowDialog(this);
    }
}

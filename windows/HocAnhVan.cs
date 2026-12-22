// Học Anh Văn cho Windows: chép trang web của app (nằm sẵn trong exe) ra máy rồi mở bằng Edge hoặc Chrome trong cửa sổ riêng.
// Tiến độ của bé lưu trong %LOCALAPPDATA%\HocAnhVan\data, tách khỏi trình duyệt của ba mẹ.
using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

static class HocAnhVan
{
    [STAThread]
    static void Main(string[] args)
    {
        try
        {
            string home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "HocAnhVan");
            string www = Path.Combine(home, "www"), mark = Path.Combine(www, "version.txt");
            Assembly me = Assembly.GetExecutingAssembly();
            string version = me.GetName().Version.ToString();
            if (!File.Exists(mark) || File.ReadAllText(mark) != version)
            {
                using (Stream s = me.GetManifestResourceStream("www.zip"))
                using (ZipArchive zip = new ZipArchive(s))
                    foreach (ZipArchiveEntry e in zip.Entries)
                    {
                        if (e.Name == "") continue;
                        string to = Path.Combine(www, e.FullName.Replace('/', '\\'));
                        Directory.CreateDirectory(Path.GetDirectoryName(to));
                        e.ExtractToFile(to, true);
                    }
                File.WriteAllText(mark, version); // ghi sau cùng: lần trước chép dở thì lần sau chép lại
            }
            string page = new Uri(Path.Combine(www, "index.html")).AbsoluteUri, browser = Find();
            if (browser == null) { Process.Start(new ProcessStartInfo(page) { UseShellExecute = true }); return; }
            Process.Start(new ProcessStartInfo(browser, "--app=\"" + page + "\" --user-data-dir=\"" + Path.Combine(home, "data")
                + "\" --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required --window-size=1100,800 "
                + string.Join(" ", args)) { UseShellExecute = false });
        }
        catch (Exception e)
        {
            MessageBox.Show("Không mở được app.\n\n" + e.Message, "Học Anh Văn", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    static string Find()
    {
        string[] roots = { Environment.GetEnvironmentVariable("ProgramFiles(x86)"), Environment.GetEnvironmentVariable("ProgramW6432"),
            Environment.GetEnvironmentVariable("ProgramFiles"), Environment.GetEnvironmentVariable("LocalAppData") };
        foreach (string app in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" })
            foreach (string r in roots)
                if (!string.IsNullOrEmpty(r) && File.Exists(Path.Combine(r, app))) return Path.Combine(r, app);
        return null;
    }
}

using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Windows.Forms;

namespace FontGame
{
    internal static class Program
    {
        private const string AppTitle = "偏旁碰碰乐";

        [STAThread]
        private static int Main()
        {
            try
            {
                string appRoot = PrepareAppFiles();
                string indexPath = Path.Combine(appRoot, "index.html");
                string appUrl = new Uri(indexPath).AbsoluteUri;
                LaunchBrowser(appUrl);
                return 0;
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "偏旁碰碰乐启动失败：\r\n" + ex.Message,
                    AppTitle,
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return 1;
            }
        }

        private static string PrepareAppFiles()
        {
            string baseDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app");
            Directory.CreateDirectory(baseDir);

            WriteResourceToFile("AppAssets.index.html", Path.Combine(baseDir, "index.html"));
            WriteResourceToFile("AppAssets.styles.css", Path.Combine(baseDir, "styles.css"));
            WriteResourceToFile("AppAssets.script.js", Path.Combine(baseDir, "script.js"));

            return baseDir;
        }

        private static void WriteResourceToFile(string resourceName, string outputPath)
        {
            Assembly assembly = Assembly.GetExecutingAssembly();
            using (Stream input = assembly.GetManifestResourceStream(resourceName))
            {
                if (input == null)
                {
                    throw new InvalidOperationException("找不到内置资源：" + resourceName);
                }

                using (FileStream output = new FileStream(outputPath, FileMode.Create, FileAccess.Write, FileShare.None))
                {
                    input.CopyTo(output);
                }
            }
        }

        private static void LaunchBrowser(string appUrl)
        {
            string edgePath = FindEdgeExecutable();
            if (!string.IsNullOrEmpty(edgePath))
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = edgePath,
                    Arguments = "--app=\"" + appUrl + "\" --start-maximized",
                    UseShellExecute = true
                });
                return;
            }

            Process.Start(new ProcessStartInfo
            {
                FileName = appUrl,
                UseShellExecute = true
            });
        }

        private static string FindEdgeExecutable()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft", "Edge", "Application", "msedge.exe")
            };

            for (int i = 0; i < candidates.Length; i++)
            {
                if (File.Exists(candidates[i]))
                {
                    return candidates[i];
                }
            }

            return null;
        }
    }
}

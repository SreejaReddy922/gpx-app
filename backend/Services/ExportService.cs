using System.Text;
using backend.Models;

namespace backend.Services
{
    public class ExportService
    {
        public byte[] ToGpx(GpxTrack track)
        {
            var sb = new StringBuilder();
            sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
            sb.AppendLine("<gpx version=\"1.1\" creator=\"GPX App\"> ");
            sb.AppendLine($"  <trk><name>{System.Security.SecurityElement.Escape(track.Name)}</name><trkseg>");

            foreach (var pt in track.Points)
            {
                sb.Append($"    <trkpt lat=\"{pt.Latitude}\" lon=\"{pt.Longitude}\"> ");
                if (pt.Elevation.HasValue)
                    sb.Append($"<ele>{pt.Elevation}</ele>");
                sb.AppendLine("</trkpt>");
            }

            sb.AppendLine("  </trkseg></trk></gpx>");
            return Encoding.UTF8.GetBytes(sb.ToString());
        }

        public byte[] ToKml(GpxTrack track)
        {
            var sb = new StringBuilder();
            sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
            sb.AppendLine("<kml xmlns=\"http://www.opengis.net/kml/2.2\">");
            sb.AppendLine("<Document>");
            sb.AppendLine($"  <name>{System.Security.SecurityElement.Escape(track.Name)}</name>");
            sb.AppendLine("  <Placemark>");
            sb.AppendLine("    <LineString><coordinates>");

            foreach (var pt in track.Points)
                sb.AppendLine($"      {pt.Longitude},{pt.Latitude},{pt.Elevation ?? 0}");

            sb.AppendLine("    </coordinates></LineString>");
            sb.AppendLine("  </Placemark></Document></kml>");
            return Encoding.UTF8.GetBytes(sb.ToString());
        }
    }
}

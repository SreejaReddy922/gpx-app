using System.Xml.Linq;
using backend.Models;

namespace backend.Services
{
    public class GpxParserService
    {
        public GpxTrack Parse(Stream fileStream)
        {
            // Read full stream to handle malformed prefix/suffix safely
            string xml;
            using (var reader = new StreamReader(fileStream, System.Text.Encoding.UTF8, true, 1024, true))
            {
                xml = reader.ReadToEnd();
            }

            if (string.IsNullOrWhiteSpace(xml))
                throw new InvalidDataException("GPX file is empty.");

            xml = xml.Trim();
            var startIndex = xml.IndexOf('<');
            if (startIndex > 0)
                xml = xml.Substring(startIndex);

            XDocument doc;
            try
            {
                doc = XDocument.Parse(xml);
            }
            catch (System.Xml.XmlException ex)
            {
                // Re-throw with more context for logging and response
                throw new InvalidDataException("Invalid GPX XML format", ex);
            }

            var track = new GpxTrack();
            var rootNs = doc.Root?.GetDefaultNamespace();

            var nameEl = doc.Descendants().FirstOrDefault(e => e.Name.LocalName.Equals("name", StringComparison.OrdinalIgnoreCase));
            if (nameEl != null)
                track.Name = nameEl.Value;

            var pointElements = doc.Descendants().Where(e => e.Name.LocalName.Equals("trkpt", StringComparison.OrdinalIgnoreCase)).ToList();
            if (!pointElements.Any())
            {
                pointElements = doc.Descendants().Where(e => e.Name.LocalName.Equals("wpt", StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var points = new List<GpxPoint>();

            foreach (var pt in pointElements)
            {
                if (!double.TryParse(pt.Attribute("lat")?.Value, out var lat) ||
                    !double.TryParse(pt.Attribute("lon")?.Value, out var lon))
                {
                    continue;
                }

                double? ele = null;
                if (double.TryParse(pt.Elements().FirstOrDefault(e => e.Name.LocalName.Equals("ele", StringComparison.OrdinalIgnoreCase))?.Value, out var eVal))
                    ele = eVal;

                DateTime? time = null;
                var timeValue = pt.Elements().FirstOrDefault(e => e.Name.LocalName.Equals("time", StringComparison.OrdinalIgnoreCase))?.Value;
                if (DateTime.TryParse(timeValue, out var tVal))
                    time = tVal;

                points.Add(new GpxPoint
                {
                    Latitude = lat,
                    Longitude = lon,
                    Elevation = ele,
                    Time = time
                });
            }

            track.Points = points;
            return track;
        }
    }
}

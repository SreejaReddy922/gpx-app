using backend.Models;

namespace backend.Services
{
    public class AreaCalculatorService
    {
        private double ToRad(double deg) => deg * Math.PI / 180;

        public double DistanceBetweenPoints(GpxPoint a, GpxPoint b)
        {
            const double R = 6371000;
            double lat1 = ToRad(a.Latitude);
            double lat2 = ToRad(b.Latitude);
            double dLat = ToRad(b.Latitude - a.Latitude);
            double dLon = ToRad(b.Longitude - a.Longitude);

            double h = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                       Math.Cos(lat1) * Math.Cos(lat2) *
                       Math.Sin(dLon / 2) * Math.Sin(dLon / 2);

            return R * 2 * Math.Atan2(Math.Sqrt(h), Math.Sqrt(1 - h));
        }

        public double TotalDistance(List<GpxPoint> points)
        {
            if (points == null || points.Count < 2)
                return 0;

            double total = 0;
            for (int i = 1; i < points.Count; i++)
                total += DistanceBetweenPoints(points[i - 1], points[i]);

            return Math.Round(total, 2);
        }

        public List<double> SegmentDistances(List<GpxPoint> points)
        {
            var segmentDistances = new List<double>();
            if (points == null || points.Count < 2)
                return segmentDistances;

            for (int i = 1; i < points.Count; i++)
                segmentDistances.Add(Math.Round(DistanceBetweenPoints(points[i - 1], points[i]), 2));

            return segmentDistances;
        }

        public (double horizontal, double vertical, double bboxPerimeter, double top, double bottom, double left, double right) BoundingBoxSides(List<GpxPoint> points)
        {
            if (points == null || points.Count < 2)
                return (0, 0, 0, 0, 0, 0, 0);

            var minLat = points.Min(p => p.Latitude);
            var maxLat = points.Max(p => p.Latitude);
            var minLon = points.Min(p => p.Longitude);
            var maxLon = points.Max(p => p.Longitude);

            var midLat = (minLat + maxLat) / 2.0;
            var midLon = (minLon + maxLon) / 2.0;

            var horizontal = DistanceBetweenPoints(new GpxPoint { Latitude = midLat, Longitude = minLon }, new GpxPoint { Latitude = midLat, Longitude = maxLon });
            var vertical = DistanceBetweenPoints(new GpxPoint { Latitude = minLat, Longitude = midLon }, new GpxPoint { Latitude = maxLat, Longitude = midLon });

            var top = Math.Round(horizontal, 2);
            var bottom = Math.Round(horizontal, 2);
            var left = Math.Round(vertical, 2);
            var right = Math.Round(vertical, 2);
            var bboxPerimeter = Math.Round(2 * (horizontal + vertical), 2);

            return (Math.Round(horizontal, 2), Math.Round(vertical, 2), bboxPerimeter, top, bottom, left, right);
        }

        public double PolygonArea(List<GpxPoint> points)
        {
            if (points == null || points.Count < 3)
                return 0;

            double refLat = ToRad(points[0].Latitude);
            double R = 6371000;

            var coords = points.Select(p => new
            {
                x = R * ToRad(p.Longitude) * Math.Cos(refLat),
                y = R * ToRad(p.Latitude)
            }).ToList();

            double area = 0;
            int n = coords.Count;
            for (int i = 0; i < n; i++)
            {
                int j = (i + 1) % n;
                area += coords[i].x * coords[j].y;
                area -= coords[j].x * coords[i].y;
            }

            return Math.Round(Math.Abs(area) / 2, 2);
        }

        public double SquareMetersToAcres(double sqMeters)
        {
            return Math.Round(sqMeters * 0.000247105381, 4);
        }
    }
}

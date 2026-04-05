namespace backend.Models
{
    public class GpxPoint
    {
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public double? Elevation { get; set; }
        public DateTime? Time { get; set; }
    }

    public class GpxTrack
    {
        public string Name { get; set; } = "Unnamed Track";
        public List<GpxPoint> Points { get; set; } = new();
    }
}

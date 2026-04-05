using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GpxController : ControllerBase
    {
        private readonly GpxParserService _parser;
        private readonly AreaCalculatorService _calculator;
        private readonly ExportService _export;

        public GpxController(GpxParserService parser, AreaCalculatorService calculator, ExportService export)
        {
            _parser = parser;
            _calculator = calculator;
            _export = export;
        }

        [HttpPost("upload")]
        public IActionResult Upload(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            if (!file.FileName.EndsWith(".gpx", StringComparison.OrdinalIgnoreCase))
                return BadRequest("Only .gpx files are allowed.");

            try
            {
                var track = _parser.Parse(file.OpenReadStream());
                if (track == null || track.Points == null || !track.Points.Any())
                    return BadRequest("No track points found in GPX file.");

                return Ok(track);
            }
            catch (Exception ex)
            {
                // Log exception if logging exists; for now return safe error
                return StatusCode(500, new { error = "GPX parsing failed", message = ex.Message });
            }
        }

        [HttpPost("calculate")]
        public IActionResult Calculate([FromBody] List<GpxPoint>? points)
        {
            if (points == null || points.Count < 2)
                return BadRequest("Need at least 2 points.");

            var totalDistance = _calculator.TotalDistance(points);
            var perimeter = points.Count >= 3
                ? Math.Round(totalDistance + _calculator.DistanceBetweenPoints(points.Last(), points.First()), 2)
                : 0;
            var area = points.Count >= 3 ? _calculator.PolygonArea(points) : 0;
            var areaAcres = _calculator.SquareMetersToAcres(area);
            var sideDistances = _calculator.SegmentDistances(points);
            var (horizontal, vertical, bboxPerimeter, top, bottom, left, right) = _calculator.BoundingBoxSides(points);

            var result = new
            {
                totalDistanceMeters = totalDistance,
                perimeterMeters = perimeter,
                areaSqMeters = area,
                areaAcres = areaAcres,
                pointCount = points.Count,
                sideDistances = sideDistances,

                // requested: 4 sides + sum
                boundingBoxHorizontalMeters = horizontal,
                boundingBoxVerticalMeters = vertical,
                boundingBoxPerimeterMeters = bboxPerimeter,
                sideTopMeters = top,
                sideBottomMeters = bottom,
                sideLeftMeters = left,
                sideRightMeters = right
            };

            return Ok(result);
        }

        [HttpPost("export/gpx")]
        public IActionResult ExportGpx([FromBody] GpxTrack? track)
        {
            if (track == null)
                return BadRequest("Track data is required.");

            var bytes = _export.ToGpx(track);
            var fileName = string.IsNullOrWhiteSpace(track.Name) ? "export.gpx" : $"{track.Name}.gpx";
            return File(bytes, "application/gpx+xml", fileName);
        }

        [HttpPost("export/kml")]
        public IActionResult ExportKml([FromBody] GpxTrack? track)
        {
            if (track == null)
                return BadRequest("Track data is required.");

            var bytes = _export.ToKml(track);
            var fileName = string.IsNullOrWhiteSpace(track.Name) ? "export.kml" : $"{track.Name}.kml";
            return File(bytes, "application/vnd.google-earth.kml+xml", fileName);
        }
    }
}

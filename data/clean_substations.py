
import geopandas as gpd
import re

# Read substation polygon and point datasets
areas = gpd.read_file("wb_substation_areas_clipped.geojson")
points = gpd.read_file("wb_substation_points_clipped.geojson")


# Extract values from OSM tags
def get_tag(tags, key):
    if not isinstance(tags, str):
        return None

    pattern = '"' + re.escape(key) + r'"\s*=>\s*"([^"]*)"'
    match = re.search(pattern, tags)

    if match:
        return match.group(1)

    return None


# Prepare polygon records
areas["source_type"] = "polygon"
areas["asset_id"] = areas["osm_way_id"].astype(str)

# Prepare point records
points["source_type"] = "point"
points["asset_id"] = points["osm_id"].astype(str)

# Rename OSM tags into common fields
for key in ["voltage", "operator", "substation"]:
    areas[key] = areas["other_tags"].apply(
        lambda tags: get_tag(tags, key)
    )
    points[key] = points["other_tags"].apply(
        lambda tags: get_tag(tags, key)
    )

# Keep common columns
areas = areas[
    ["asset_id", "name", "source_type", "voltage",
     "operator", "substation", "geometry"]
]

points = points[
    ["asset_id", "name", "source_type", "voltage",
     "operator", "substation", "geometry"]
]

# Combine both datasets
substations = gpd.GeoDataFrame(
    __import__("pandas").concat([areas, points], ignore_index=True),
    geometry="geometry",
    crs=areas.crs
)

# Save combined dataset
substations.to_file(
    "wb_substations_clean.geojson",
    driver="GeoJSON"
)

# Display results
print("Substation dataset created!")
print("Total features:", len(substations))
print("Polygon features:", len(areas))
print("Point features:", len(points))

print("\nSubstation records:")
print(substations.drop(columns="geometry").to_string(index=False))

print("\nMissing voltage:", substations["voltage"].isna().sum())

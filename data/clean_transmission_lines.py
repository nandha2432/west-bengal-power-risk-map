
import geopandas as gpd
import re

# Load original data
gdf = gpd.read_file("wb_transmission_lines_clipped.geojson")

def get_tag(tags, key):
    if not isinstance(tags, str):
        return None

    pattern = '"' + re.escape(key) + r'"\s*=>\s*"([^"]*)"'
    match = re.search(pattern, tags)

    if match:
        return match.group(1)

    return None


# Extract OSM tags
for key in ["voltage", "operator", "circuits", "cables"]:
    gdf[key] = gdf["other_tags"].apply(
        lambda tags: get_tag(tags, key)
    )

# Save output
gdf.to_file("wb_transmission_lines_clean.geojson", driver="GeoJSON")

print("Total features:", len(gdf))
print("Missing voltage:", gdf["voltage"].isna().sum())
print("\nFirst 15 records:")
print(gdf[["voltage", "operator", "circuits", "cables"]].head(15).to_string(index=False))

print("\nActual tag example:")
print(repr(gdf["other_tags"].dropna().iloc[0]))
print("\nVoltage distribution:")
print(gdf["voltage"].value_counts(dropna=False))

print("\nUnique voltage values:")
print(sorted(gdf["voltage"].dropna().unique()))

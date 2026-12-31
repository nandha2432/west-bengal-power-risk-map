
package com.wbpower.backend.service;

import com.wbpower.backend.entity.Substation;
import com.wbpower.backend.repository.SubstationRepository;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.List;

@Service
public class SubstationImportService {

    private final SubstationRepository repository;

    @Value("${app.import.substations-csv}")
    private String csvFilePath;

    public SubstationImportService(SubstationRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Map<String, Object> importCsv() throws Exception {

        int inserted = 0;
        int updated = 0;
        int skipped = 0;

        List<String> errors = new ArrayList<>();

        Path path = Path.of(csvFilePath);

        try (Reader reader = new BufferedReader(new InputStreamReader(
                new FileInputStream(path.toFile()), StandardCharsets.UTF_8))) {
            reader.mark(1);
            if (reader.read() != '\uFEFF') {
                reader.reset();
            }

            try (CSVParser parser = CSVFormat.DEFAULT.builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .get()
                    .parse(reader)) {
                for (CSVRecord record : parser) {

                try {
                    Long osmId = parseLong(record.get("osm_id"));

                    if (osmId == null) {
                        skipped++;
                        errors.add("Row " + record.getRecordNumber()
                                + ": Missing OSM ID");
                        continue;
                    }

                    Substation substation = repository
                            .findByOsmId(osmId)
                            .orElse(new Substation());

                    boolean isNew = substation.getOsmId() == null;

                    substation.setOsmId(osmId);
                    substation.setName(emptyToNull(record.get("name")));
                    substation.setGeometryType(emptyToNull(record.get("geometry_type")));

                    substation.setElevationM(parseDouble(record.get("elevation_m")));
                    substation.setWaterPct(parseDouble(record.get("water_pct")));

                    substation.setStorms(parseInteger(record.get("storms")));
                    substation.setStorms34kt(parseInteger(record.get("storms_34kt")));

                    substation.setElevComponent(parseDouble(record.get("elev_component")));
                    substation.setWaterComponent(parseDouble(record.get("water_component")));
                    substation.setCycloneComponent(parseDouble(record.get("cyclone_component")));

                    substation.setPrimaryScore(parseDouble(record.get("primary_score")));
                    substation.setSensitivityScore(parseDouble(record.get("sensitivity_score")));

                    substation.setVoltageKv(parseDouble(record.get("voltage_kv")));
                    substation.setVoltageImportance(parseDouble(record.get("voltage_importance")));

                    substation.setImportanceAssumed(emptyToNull(record.get("importance_assumed")));
                    substation.setVerificationFlag(emptyToNull(record.get("verification_flag")));
                    substation.setLabel(emptyToNull(record.get("label")));

                    substation.setPrimaryRank(parseInteger(record.get("primary_rank")));
                    substation.setPrimaryCategory(emptyToNull(record.get("primary_category")));

                    substation.setSensitivityRank(parseInteger(record.get("sensitivity_rank")));
                    substation.setSensitivityCategory(emptyToNull(record.get("sensitivity_category")));

                    substation.setVerificationStatus(emptyToNull(record.get("verification_status")));
                    substation.setNameSource(emptyToNull(record.get("name_source")));

                    repository.save(substation);

                    if (isNew) {
                        inserted++;
                    } else {
                        updated++;
                    }

                } catch (Exception e) {
                    skipped++;
                    errors.add("Row " + record.getRecordNumber()
                            + ": " + e.getMessage());
                }
                }
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("inserted", inserted);
        result.put("updated", updated);
        result.put("skipped", skipped);
        result.put("errors", errors);

        return result;
    }

    private String emptyToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private Long parseLong(String value) {
        String cleaned = emptyToNull(value);
        return cleaned == null ? null : Long.parseLong(cleaned);
    }

    private Integer parseInteger(String value) {
        String cleaned = emptyToNull(value);
        return cleaned == null ? null : Integer.parseInt(cleaned);
    }

    private Double parseDouble(String value) {
        String cleaned = emptyToNull(value);
        return cleaned == null ? null : Double.parseDouble(cleaned);
    }
}

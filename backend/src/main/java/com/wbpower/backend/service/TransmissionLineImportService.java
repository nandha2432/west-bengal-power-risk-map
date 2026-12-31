
package com.wbpower.backend.service;

import com.wbpower.backend.entity.TransmissionLine;
import com.wbpower.backend.repository.TransmissionLineRepository;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@Service
public class TransmissionLineImportService {

    private final TransmissionLineRepository repository;

    @Value("${app.import.lines-csv}")
    private String csvFilePath;

    public TransmissionLineImportService(
            TransmissionLineRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Map<String, Object> importCsv() throws Exception {

        int inserted = 0;
        int updated = 0;
        int skipped = 0;

        List<String> errors = new ArrayList<>();

        Path path = Path.of(csvFilePath);

        try (BufferedReader reader = Files.newBufferedReader(
                path, StandardCharsets.UTF_8)) {

            // Remove UTF-8 BOM if present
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
                        Long fid = parseLong(record.get("fid"));

                        if (fid == null) {
                            skipped++;
                            errors.add("Row " + record.getRecordNumber()
                                    + ": Missing FID");
                            continue;
                        }

                        TransmissionLine line = repository
                                .findByFid(fid)
                                .orElse(new TransmissionLine());

                        boolean isNew = line.getFid() == null;

                        line.setFid(fid);
                        line.setOsmId(parseLong(record.get("osm_id")));
                        line.setVoltageTag(emptyToNull(record.get("voltage_tag")));

                        line.setLengthKm(parseDouble(record.get("length_km")));
                        line.setElevMedianM(parseDouble(record.get("elev_median_m")));
                        line.setWaterPct(parseDouble(record.get("water_pct")));

                        line.setStorms(parseInteger(record.get("storms")));
                        line.setStorms34kt(parseInteger(record.get("storms_34kt")));

                        line.setVoltageImportance(parseDouble(record.get("voltage_importance")));
                        line.setImportanceAssumed(emptyToNull(record.get("importance_assumed")));
                        line.setDataStatus(emptyToNull(record.get("data_status")));
                        line.setLabel(emptyToNull(record.get("label")));

                        line.setElevComponent(parseDouble(record.get("elev_component")));
                        line.setWaterComponent(parseDouble(record.get("water_component")));
                        line.setCycloneComponent(parseDouble(record.get("cyclone_component")));

                        line.setPrimaryScore(parseDouble(record.get("primary_score")));
                        line.setSensitivityScore(parseDouble(record.get("sensitivity_score")));

                        line.setPrimaryRank(parseInteger(record.get("primary_rank")));
                        line.setPrimaryCategory(emptyToNull(record.get("primary_category")));

                        line.setSensitivityRank(parseInteger(record.get("sensitivity_rank")));
                        line.setSensitivityCategory(emptyToNull(record.get("sensitivity_category")));

                        repository.save(line);

                        if (isNew) inserted++;
                        else updated++;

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
        return value == null || value.isBlank()
                ? null : value.trim();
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

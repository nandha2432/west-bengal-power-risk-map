
package com.wbpower.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;

@RestController
@RequestMapping("/api/map")
@CrossOrigin(origins = "*")
public class MapController {

    @Value("${app.map.substations-geojson}")
    private String substationsPath;

    @Value("${app.map.lines-geojson}")
    private String linesPath;

    @GetMapping(value = "/substations", produces = "application/geo+json")
    public ResponseEntity<Resource> getSubstationsGeoJSON() {

        Resource resource = new FileSystemResource(
                Path.of(substationsPath).toAbsolutePath()
        );

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("application/geo+json"))
                .body(resource);
    }

    @GetMapping(value = "/transmission-lines", produces = "application/geo+json")
    public ResponseEntity<Resource> getLinesGeoJSON() {

        Resource resource = new FileSystemResource(
                Path.of(linesPath).toAbsolutePath()
        );

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("application/geo+json"))
                .body(resource);
    }
}

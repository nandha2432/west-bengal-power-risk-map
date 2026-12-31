package com.wbpower.backend.controller;

import com.wbpower.backend.entity.Substation;
import com.wbpower.backend.repository.SubstationRepository;
import com.wbpower.backend.service.SubstationImportService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/substations")
@CrossOrigin(origins = "*")
public class SubstationController {

    private final SubstationRepository repository;
    private final SubstationImportService importService;

    public SubstationController(
            SubstationRepository repository,
            SubstationImportService importService) {

        this.repository = repository;
        this.importService = importService;
    }

    @GetMapping
    public List<Substation> getAllSubstations() {
        return repository.findAll();
    }

    @PostMapping("/import")
    public Map<String, Object> importSubstations() throws Exception {
        return importService.importCsv();
    }
}
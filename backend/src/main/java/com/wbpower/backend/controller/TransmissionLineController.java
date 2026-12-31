
package com.wbpower.backend.controller;

import com.wbpower.backend.entity.TransmissionLine;
import com.wbpower.backend.repository.TransmissionLineRepository;
import com.wbpower.backend.service.TransmissionLineImportService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transmission-lines")
@CrossOrigin(origins = "*")
public class TransmissionLineController {

    private final TransmissionLineRepository repository;
    private final TransmissionLineImportService importService;

    public TransmissionLineController(
            TransmissionLineRepository repository,
            TransmissionLineImportService importService) {

        this.repository = repository;
        this.importService = importService;
    }

    @GetMapping
    public List<TransmissionLine> getAllLines() {
        return repository.findAll();
    }

    @PostMapping("/import")
    public Map<String, Object> importLines() throws Exception {
        return importService.importCsv();
    }
}

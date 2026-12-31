
package com.wbpower.backend.repository;

import com.wbpower.backend.entity.TransmissionLine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TransmissionLineRepository
        extends JpaRepository<TransmissionLine, Long> {

    Optional<TransmissionLine> findByFid(Long fid);
}

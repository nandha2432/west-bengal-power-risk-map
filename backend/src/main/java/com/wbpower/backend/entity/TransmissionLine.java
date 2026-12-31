
package com.wbpower.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "transmission_lines")
public class TransmissionLine {

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getFid() {
        return fid;
    }

    public void setFid(Long fid) {
        this.fid = fid;
    }

    public Long getOsmId() {
        return osmId;
    }

    public void setOsmId(Long osmId) {
        this.osmId = osmId;
    }

    public String getVoltageTag() {
        return voltageTag;
    }

    public void setVoltageTag(String voltageTag) {
        this.voltageTag = voltageTag;
    }

    public Double getLengthKm() {
        return lengthKm;
    }

    public void setLengthKm(Double lengthKm) {
        this.lengthKm = lengthKm;
    }

    public Double getElevMedianM() {
        return elevMedianM;
    }

    public void setElevMedianM(Double elevMedianM) {
        this.elevMedianM = elevMedianM;
    }

    public Double getWaterPct() {
        return waterPct;
    }

    public void setWaterPct(Double waterPct) {
        this.waterPct = waterPct;
    }

    public Integer getStorms() {
        return storms;
    }

    public void setStorms(Integer storms) {
        this.storms = storms;
    }

    public Integer getStorms34kt() {
        return storms34kt;
    }

    public void setStorms34kt(Integer storms34kt) {
        this.storms34kt = storms34kt;
    }

    public Double getVoltageImportance() {
        return voltageImportance;
    }

    public void setVoltageImportance(Double voltageImportance) {
        this.voltageImportance = voltageImportance;
    }

    public String getImportanceAssumed() {
        return importanceAssumed;
    }

    public void setImportanceAssumed(String importanceAssumed) {
        this.importanceAssumed = importanceAssumed;
    }

    public String getDataStatus() {
        return dataStatus;
    }

    public void setDataStatus(String dataStatus) {
        this.dataStatus = dataStatus;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public Double getElevComponent() {
        return elevComponent;
    }

    public void setElevComponent(Double elevComponent) {
        this.elevComponent = elevComponent;
    }

    public Double getWaterComponent() {
        return waterComponent;
    }

    public void setWaterComponent(Double waterComponent) {
        this.waterComponent = waterComponent;
    }

    public Double getCycloneComponent() {
        return cycloneComponent;
    }

    public void setCycloneComponent(Double cycloneComponent) {
        this.cycloneComponent = cycloneComponent;
    }

    public Double getPrimaryScore() {
        return primaryScore;
    }

    public void setPrimaryScore(Double primaryScore) {
        this.primaryScore = primaryScore;
    }

    public Double getSensitivityScore() {
        return sensitivityScore;
    }

    public void setSensitivityScore(Double sensitivityScore) {
        this.sensitivityScore = sensitivityScore;
    }

    public Integer getPrimaryRank() {
        return primaryRank;
    }

    public void setPrimaryRank(Integer primaryRank) {
        this.primaryRank = primaryRank;
    }

    public String getPrimaryCategory() {
        return primaryCategory;
    }

    public void setPrimaryCategory(String primaryCategory) {
        this.primaryCategory = primaryCategory;
    }

    public Integer getSensitivityRank() {
        return sensitivityRank;
    }

    public void setSensitivityRank(Integer sensitivityRank) {
        this.sensitivityRank = sensitivityRank;
    }

    public String getSensitivityCategory() {
        return sensitivityCategory;
    }

    public void setSensitivityCategory(String sensitivityCategory) {
        this.sensitivityCategory = sensitivityCategory;
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long fid;

    private Long osmId;
    private String voltageTag;

    private Double lengthKm;
    private Double elevMedianM;
    private Double waterPct;

    private Integer storms;
    private Integer storms34kt;

    private Double voltageImportance;
    private String importanceAssumed;
    private String dataStatus;
    private String label;

    private Double elevComponent;
    private Double waterComponent;
    private Double cycloneComponent;

    private Double primaryScore;
    private Double sensitivityScore;

    private Integer primaryRank;
    private String primaryCategory;

    private Integer sensitivityRank;
    private String sensitivityCategory;
}

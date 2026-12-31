package com.wbpower.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "substations")
public class Substation {
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOsmId() {
        return osmId;
    }

    public void setOsmId(Long osmId) {
        this.osmId = osmId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getGeometryType() {
        return geometryType;
    }

    public void setGeometryType(String geometryType) {
        this.geometryType = geometryType;
    }

    public Double getElevationM() {
        return elevationM;
    }

    public void setElevationM(Double elevationM) {
        this.elevationM = elevationM;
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

    public Double getVoltageKv() {
        return voltageKv;
    }

    public void setVoltageKv(Double voltageKv) {
        this.voltageKv = voltageKv;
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

    public String getVerificationFlag() {
        return verificationFlag;
    }

    public void setVerificationFlag(String verificationFlag) {
        this.verificationFlag = verificationFlag;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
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

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(String verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public String getNameSource() {
        return nameSource;
    }

    public void setNameSource(String nameSource) {
        this.nameSource = nameSource;
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private Long osmId;

    private String name;
    private String geometryType;

    @Column(name = "elevation_m")
    private Double elevationM;
    private Double waterPct;

    private Integer storms;
    @Column(name = "storms_34kt")
    private Integer storms34kt;

    private Double elevComponent;
    private Double waterComponent;
    private Double cycloneComponent;

    private Double primaryScore;
    private Double sensitivityScore;

    private Double voltageKv;
    private Double voltageImportance;

    private String importanceAssumed;
    private String verificationFlag;
    private String label;

    private Integer primaryRank;
    private String primaryCategory;

    private Integer sensitivityRank;
    private String sensitivityCategory;

    private String verificationStatus;
    private String nameSource;
}

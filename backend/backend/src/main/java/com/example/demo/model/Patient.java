package com.example.demo.model;

import jakarta.persistence.*;

@Entity
@Table(name="patient")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;   // internal DB id

    @Column(unique=true)
    private String patientId; // P1, P2, P3

    private String name;
    private String email;
    private String phone;
    private String password;
    private String address;
    private String blood;
    private String height;
    private String weight;
    private String report;

    private Boolean cardGenerated = false;

    public Boolean getCardGenerated(){
        return cardGenerated;
    }

    public void setCardGenerated(Boolean cardGenerated){
        this.cardGenerated = cardGenerated;
    }

    public Patient(){}

    public Long getId(){ return id; }

    public String getPatientId(){ return patientId; }
    public void setPatientId(String patientId){
        this.patientId=patientId;
    }

    public String getName(){ return name; }
    public void setName(String name){ this.name=name; }

    public String getEmail(){ return email; }
    public void setEmail(String email){ this.email=email; }

    public String getPhone(){ return phone; }
    public void setPhone(String phone){ this.phone=phone; }

    public String getPassword(){ return password; }
    public void setPassword(String password){
        this.password=password;
    }
    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getBlood() {
        return blood;
    }

    public void setBlood(String blood) {
        this.blood = blood;
    }

    public String getHeight() {
        return height;
    }

    public void setHeight(String height) {
        this.height = height;
    }

    public String getWeight() {
        return weight;
    }

    public void setWeight(String weight) {
        this.weight = weight;
    }

    public String getReport() {
        return report;
    }

    public void setReport(String report) {
        this.report = report;
    }
}
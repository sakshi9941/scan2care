package com.example.demo.repository;;

import com.example.demo.model.Patient;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PatientRepository
        extends JpaRepository<Patient,Long>{

    Patient findByEmail(String email);

    Patient findByPatientId(String patientId);

}
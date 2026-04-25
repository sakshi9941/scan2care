package com.example.demo.controller;
import com.example.demo.model.Doctor;
import com.example.demo.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/doctor")
@CrossOrigin
public class DoctorController {

    @Autowired
    private DoctorRepository repo;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Doctor doc){

        try {

            System.out.println("Incoming Doctor: " + doc.getEmail());

            Optional<Doctor> existing = repo.findByEmail(doc.getEmail());

            if(existing.isPresent()){
                return ResponseEntity.status(409).body("Doctor already registered");
            }

            Doctor saved = repo.save(doc);

            return ResponseEntity.ok(saved);

        } catch(Exception e){
            e.printStackTrace();   // 🔥 THIS WILL SHOW REAL ERROR
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Doctor req){

        Optional<Doctor> doc = repo.findByEmail(req.getEmail());

        if(doc.isEmpty()){
            return ResponseEntity.status(404).body("Doctor not registered");
        }

        if(!doc.get().getPassword().equals(req.getPassword())){
            return ResponseEntity.status(401).body("Wrong password");
        }

        return ResponseEntity.ok(doc);
    }
}
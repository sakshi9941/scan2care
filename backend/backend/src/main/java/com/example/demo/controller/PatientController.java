package com.example.demo.controller;
import java.util.Optional;
import com.example.demo.model.Patient;
import org.springframework.http.ResponseEntity;
import com.example.demo.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;


@RestController
@CrossOrigin("*")
public class PatientController {

    @Autowired
    private PatientRepository patientRepo;
    private PatientRepository repo;

    public PatientController(PatientRepository repo) {
        this.repo = repo;
    }

    // ✅ REGISTER
    @PostMapping("/api/register")
    public ResponseEntity<?> register(@RequestBody Patient p){

        try {

            if(repo.findByEmail(p.getEmail()) != null){
                return ResponseEntity.status(409)
                        .body("Email already exists");
            }

            Patient saved = repo.save(p);
            return ResponseEntity.ok(saved);

        } catch(Exception e){
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body("Server error: " + e.getMessage());
        }
    }


    // ✅ LOGIN (PATIENT)
    @PostMapping("/api/login")
    public ResponseEntity<?> login(@RequestBody Patient req){

        Patient user = repo.findByEmail(req.getEmail());

        if(user == null){
            return ResponseEntity.status(404)
                    .body("User not found");
        }

        if(!user.getPassword().equals(req.getPassword())){
            return ResponseEntity.status(401)
                    .body("Wrong password");
        }

        return ResponseEntity.ok(user);
    }

    @GetMapping("/api/patient/{id}")
    public ResponseEntity<?> getPatient(@PathVariable Long id){

        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/api/uploadReport")
    public ResponseEntity<String> uploadReport(
            @RequestParam("file") MultipartFile file)
            throws Exception{

        String fileName =
                System.currentTimeMillis()
                        + "_"
                        + file.getOriginalFilename();

        Path path=
                Paths.get("uploads")
                        .resolve(fileName);

        Files.write(
                path,
                file.getBytes()
        );

        return ResponseEntity.ok(fileName);
    }

    // ✅ SAVE HEALTH CARD DATA
    @PostMapping("/savePatient")
    public ResponseEntity<?> savePatient(
            @RequestBody Patient req){

        // registered patient शोध
        Patient p = repo.findByEmail(req.getEmail());

        if(p == null){
            return ResponseEntity
                    .badRequest()
                    .body("Register first");
        }

        // UPDATE existing row
        p.setName(req.getName());
        p.setPhone(req.getPhone());
        p.setAddress(req.getAddress());
        p.setBlood(req.getBlood());
        p.setHeight(req.getHeight());
        p.setWeight(req.getWeight());
        p.setReport(req.getReport());


        Patient saved = repo.save(p);

        return ResponseEntity.ok(saved);

    }

    // ✅ FETCH BY ID
    @GetMapping("/patient/{id}")
    public ResponseEntity<?> get(@PathVariable Long id){

        Optional<Patient> patient = patientRepo.findById(Long.valueOf(String.valueOf(id)));

        if(patient.isEmpty()){
            return ResponseEntity.status(404).body("Not found");
        }

        return ResponseEntity.ok(patient.get());
    }

    @GetMapping("/uploads/{fileName}")
    public ResponseEntity<Resource> getFile(
            @PathVariable String fileName)
            throws Exception{

        Path path =
                Paths.get("uploads/")
                        .resolve(fileName);

        Resource resource =
                new UrlResource(
                        path.toUri()
                );

        return ResponseEntity.ok()
                .body(resource);
    }
    @GetMapping("/download/{fileName}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) throws Exception {

        Path path = Paths.get("uploads").resolve(fileName);

        Resource resource = new UrlResource(path.toUri());

        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + fileName + "\"")
                .header(HttpHeaders.CONTENT_TYPE, "application/octet-stream")
                .body(resource);
    }
}
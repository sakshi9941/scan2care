/* ================= GLOBAL ================= */
function showSection(id){
  document.querySelectorAll(".section").forEach(sec=>{
    sec.style.display="none";
  });

  document.getElementById(id).style.display="block";

  if(id==="resultPage"){
    loadScannedData();
  }
}

function toggleTheme(){
  document.body.classList.toggle("dark");
}

/* ================= PATIENT ================= */
function register(){

  let name = document.getElementById("name").value.trim();
  let phone = document.getElementById("phone").value.trim();
  let email = document.getElementById("email").value.trim();
  let password = document.getElementById("pass").value.trim();

  if(password.length < 12 || !/\d/.test(password)){
    passError.innerText = "Password must be at least 12 characters and contain a number";
    return;
  }

  if(!name || !phone || !email || !password){
    alert("Fill all fields");
    return;
  }

  if(!/^\d{10}$/.test(phone)){
    document.getElementById("phoneError").innerText =
      "Phone must be 10 digits";
    return;
  }

  fetch("http://localhost:8081/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      phone,
      email,
      password
    })
  })
  .then(async res => {

    let data;

    // try parse safely
    try {
      data = await res.json();
    } catch(e) {
      data = await res.text();
    }

    if(res.status === 409){
      showSection("alreadyRegistered");
      throw new Error("Already registered");
    }

    if(!res.ok){
      throw new Error(typeof data === "string" ? data : "Server error");
    }

    return data;

  })
  .then(() => {
    showSection("registerSuccess");
  })
  .catch(err => {
    console.log("REGISTER ERROR:", err);

    if(err.message !== "Already registered"){
      alert("Registration failed. Check backend or API");
    }
  });

}
/* LOGIN */
function login(){

 let email =
 document.getElementById("loginEmail").value.trim();

 let password =
 document.getElementById("loginPass").value.trim();

 if(!email || !password){
   alert("Enter email and password");
   return;
 }

 console.log(email,password); // test

 fetch("http://localhost:8081/api/login",{
   method:"POST",
   headers:{
      "Content-Type":"application/json"
   },
   body:JSON.stringify({
      email: email,
      password: password
   })
 })

 .then(async res=>{

    if(!res.ok){
       let msg = await res.text();
       throw new Error(msg);
    }

    return res.json();

 })

.then(user=>{

 localStorage.setItem(
 "loggedUser",
 JSON.stringify(user)
 );

 localStorage.setItem(
 "role",
 "patient"
 );

 // first show success page
 showSection("loginSuccess");
})

 .catch(err=>{
    console.error(err);
    alert("Invalid email or password");
 });

}
/* ================= GENERATE CARD ================= */
function generateCard(){

  let name = document.getElementById("hname").value.trim();
  let phone = document.getElementById("hphone").value.trim();
  let address = document.getElementById("address").value.trim();
  let blood = document.getElementById("blood").value.trim();
  let height = document.getElementById("height").value.trim();
  let weight = document.getElementById("weight").value.trim();

  let reportFile = document.getElementById("report").files[0];
  let reportName = reportFile ? reportFile.name : "";
  
  let user=
JSON.parse(
localStorage.getItem("loggedUser")
);

user.cardGenerated=true;

localStorage.setItem(
"loggedUser",
JSON.stringify(user)
);

if(user && user.cardGenerated === true && user.cardId){

 alert(
 "Health card already exists. Use Update option."
 );

 return;
}

  if(!name || !phone || !address){
      alert("Fill required fields");
      return;
  }

  if(!/^\d{10}$/.test(phone)){
      alert("Phone must be 10 digits");
      return;
  }

  // IMPORTANT: create patientData BEFORE fetch
  let patientData = {
  email: document.getElementById("loginEmail")?.value || "",
  name:name,
  phone:phone,
  address:address,
  blood:blood,
  height:height,
  weight:weight,
  report:reportName
};

  fetch("http://localhost:8081/savePatient",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      body:JSON.stringify(patientData)
  })

  .then(res=>{
      if(!res.ok){
         throw new Error("Save failed");
      }
      return res.json();
  })

  .then(data=>{

      // DB id returned from backend
      let patientId = data.id;

      let qr =
      `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${patientId}`;

      document.getElementById("cardPreview").innerHTML = `
      <div id="healthCard" class="health-card">

          <div class="card-left">
            <div class="card-logo">🩺 <span>Scan2Care</span></div>

            <p><b>Name:</b> ${data.name}</p>
            <p><b>Phone:</b> ${data.phone}</p>
            <p><b>Address:</b> ${data.address}</p>
          </div>

          <div class="card-right">
             <img src="${qr}" id="qrImage" crossorigin="anonymous">
             <p class="qr-id">${patientId}</p>
          </div>

      </div>
      `;

      showSection("cardPage");

  })

  .catch(err=>{
      console.error(err);
      alert("Health card generation failed");
  });

}
function downloadReport(fileName){

 if(!fileName){
   alert("No report available");
   return;
 }

 let link = document.createElement("a");

 link.href =
 "http://localhost:8081/uploads/" + fileName;

 link.download = fileName;

 document.body.appendChild(link);

 link.click();

 document.body.removeChild(link);

}

/* ================= DOCTOR ================= */

function registerDoctor(){

 let name = document.getElementById("dname").value.trim();
 let email = document.getElementById("demail").value.trim();
 let pass = document.getElementById("dpass").value.trim();

 if(!name || !email || !pass){
   alert("Fill all fields");
   return;
 }

 fetch("http://localhost:8081/api/doctor/register",{
   method:"POST",
   headers:{
     "Content-Type":"application/json"
   },
   body:JSON.stringify({
      name:name,
      email:email,
      password:pass
   })
 })

 .then(res=>{

   if(res.status===409){
      showSection("doctorAlreadyRegistered");
      throw new Error("duplicate");
   }

   if(!res.ok){
      throw new Error("Registration failed");
   }

   return res.json();
 })

 .then(data=>{
    showSection("doctorRegisterSuccess");
 })

 .catch(err=>{
  console.error("FULL ERROR:", err);
  alert(err.message);
});
}
function loginDoctor(){

 let email=document.getElementById("docLoginEmail").value.trim();
 let pass=document.getElementById("docLoginPass").value.trim();

 fetch("http://localhost:8081/api/doctor/login",{
   method:"POST",
   headers:{
      "Content-Type":"application/json"
   },
   body:JSON.stringify({
      email:email,
      password:pass
   })
 })

 .then(res=>{

   if(!res.ok){
      throw new Error("Invalid doctor login");
   }

   return res.json();
 })

 .then(data=>{

    // goes to doctor options page
    showSection("doctorDashboard");

 })

 .catch(err=>{
    alert(err.message);
 });

}

function downloadCard(){

  const card = document.getElementById("healthCard");

  if(!card){
    alert("Health card not found");
    return;
  }

  const qrImg = document.getElementById("qrImage");

  // Wait until QR image loads
  if(qrImg && !qrImg.complete){
      qrImg.onload = captureCard;
      return;
  }

  captureCard();

  function captureCard(){

    html2canvas(card,{
      useCORS:true,
      allowTaint:true,
      scale:2
    })
    .then(canvas=>{

      let link=document.createElement("a");

      link.download="Scan2Care_HealthCard.png";

      link.href=canvas.toDataURL("image/png");

      link.click();

    })
    .catch(err=>{
      console.error(err);
      alert("Download failed");
    });

  }
}
/* ================= FETCH BY ID ================= */
function fetchPatientData(){

 let id = document.getElementById("searchId").value.trim();

 if(!id){
   alert("Enter Patient ID");
   return;
 }

 id = id.replace("P","");

 fetch(`http://localhost:8081/api/patient/${id}`)

 .then(res=>{
   if(!res.ok){
      throw new Error("Patient not found");
   }
   return res.json();
 })

 .then(data=>{

   showSection("resultPage");

   document.getElementById("patientResult").innerHTML = `
      <div class="doctor-card">

        <h3>Patient Details</h3>

        <p><b>Patient ID:</b> ${data.id}</p>

        <p><b>Name:</b> ${data.name}</p>
        <p><b>Phone:</b> ${data.phone}</p>
        <p><b>Email:</b> ${data.email || "-"}</p>

        <p><b>Address:</b> ${data.address || "-"}</p>

        <p><b>Blood Group:</b> ${data.blood || "-"}</p>

        <p><b>Height:</b> ${data.height || "-"}</p>

        <p><b>Weight:</b> ${data.weight || "-"}</p>

        <p><b>Report:</b>

${data.report
? `
${data.report}

<button type="button"
onclick="downloadReport('${data.report}')">
Download
</button>
`
: `No Report Uploaded`
}

</p>
      </div>
   `;

})

 .catch(err=>{
   console.error(err);
   alert("Patient not found");
 });

}
/* ================= QR CAMERA ================= */
function startScanner(){

  const html5QrCode = new Html5Qrcode("qr-reader");

  Html5Qrcode.getCameras().then(devices => {

    if (devices && devices.length) {

      // back camera force select
      let cameraId = devices[devices.length - 1].id;

      html5QrCode.start(
        cameraId,
        {
          fps: 10,
          qrbox: 250
        },
        (decodedText) => {

          html5QrCode.stop();

          fetch(`http://localhost:8081/api/patient/${decodedText}`)
            .then(res => {

              if(!res.ok){
                throw new Error("Patient not found");
              }

              return res.json();
            })
            .then(data => {

              showSection("resultPage");

              document.getElementById("patientResult").innerHTML = `
                <div class="doctor-card">

                  <h3>Patient Details</h3>

                  <p><b>Name:</b> ${data.name}</p>
                  <p><b>Phone:</b> ${data.phone}</p>
                  <p><b>Address:</b> ${data.address}</p>
                  <p><b>Blood:</b> ${data.blood}</p>
                  <p><b>Height:</b> ${data.height}</p>
                  <p><b>Weight:</b> ${data.weight}</p>

                  ${
                    data.report
                    ? `
                      <p><b>Report:</b> ${data.report}</p>

                      <button onclick="downloadReport('${data.report}')">
                        Download
                      </button>
                    `
                    : `<p>No Report Uploaded</p>`
                  }

                </div>
              `;
            })
            .catch(err => {
              alert(err.message);
            });

        }
      );

    }
  });

}

/* ================= QR UPLOAD ================= */
function scanFromImage(){

  let file = document.getElementById("qrUpload").files[0];

  if(!file){
    alert("Upload image first");
    return;
  }

  const html5QrCode = new Html5Qrcode("qr-reader-temp");

  html5QrCode.scanFile(file, true)
    .then(decodedText => {

      console.log("Scanned ID:", decodedText);

      fetch(`http://localhost:8081/api/patient/${decodedText}`)
        .then(res => res.json())
        .then(data => {

          document.getElementById("patientDetails").innerHTML = `
            <div class="doctor-card">

              <h3>Patient Details</h3>

              <p><b>Name:</b> ${data.name}</p>
              <p><b>Phone:</b> ${data.phone}</p>
              <p><b>Address:</b> ${data.address}</p>
              <p><b>Blood:</b> ${data.blood}</p>
              <p><b>Height:</b> ${data.height}</p>
              <p><b>Weight:</b> ${data.weight}</p>

              ${
                data.report
                ? `
                  <p><b>Report:</b> ${data.report}</p>

                  <button onclick="downloadReport('${data.report}')">
                    Download
                  </button>
                `
                : `<p>No Report Uploaded</p>`
              }

            </div>
          `;
        });

    })
    .catch(()=>{
      alert("QR not detected");
    });
}
/* ================= RESULT ================= */
function loadScannedData(){

  let data = JSON.parse(localStorage.getItem("scannedPatient"));

  if(!data){
    document.getElementById("patientResult").innerHTML="No Data";
    return;
  }

  document.getElementById("patientResult").innerHTML=`
    <div class="doctor-card">
      <p><b>Name:</b> ${data.name}</p>
      <p><b>Phone:</b> ${data.phone}</p>
      <p><b>Address:</b> ${data.address}</p>
      <p><b>Blood:</b> ${data.blood}</p>
      <p><b>Height:</b> ${data.height}</p>
      <p><b>Weight:</b> ${data.weight}</p>
      <p><b>Report:</b> ${data.report}</p>
    </div>
  `;
}
function downloadReport(fileName){

  if(!fileName){
    alert("No file found");
    return;
  }

  let a = document.createElement("a");
  a.href = "/uploads/" + fileName;   // IMPORTANT: localhost काढलं
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();

}

function showProfile(){

let user =
JSON.parse(
localStorage.getItem("loggedUser")
);

showSection("profilePage");

document.getElementById(
"profileData"
).innerHTML=`

<p>Name: ${user.name}</p>
<p>Email: ${user.email}</p>
<p>Phone: ${user.phone}</p>

`;

}
function viewMyCard(){

 showSection("patientPortal");

}
function checkAccess(){

let role =
localStorage.getItem("role");

if(role==="patient"){
   showSection("patientPortal");
}

}


/* ================= INIT ================= */
window.onload = function(){

 showSection("home");
 
 updateUI();
 checkAccess();

};

let students = [];

const viewModal = new bootstrap.Modal(document.getElementById('viewModal'));



// Utility: Age Calculator

const calculateAge = (dob) => {

    const diff = Date.now() - new Date(dob).getTime();

    return Math.abs(new Date(diff).getUTCFullYear() - 1970);

};



// Utility: Image to Text (Base64)

const getBase64 = (file) => {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.readAsDataURL(file);

        reader.onload = () => resolve(reader.result);

        reader.onerror = error => reject(error);

    });

};



// Form Submission

document.getElementById('studentForm').addEventListener('submit', async function(e) {

    e.preventDefault();



    const editIndex = document.getElementById('editIndex').value;

    const dob = document.getElementById('birthdate').value;

    const age = calculateAge(dob);



    // 1. AGE CHECK (NO MINORS)

    if (age < 18) {

        alert("🚨 Registration Failed: Student must be 18+ years old.");

        return;

    }



    const fName = document.getElementById('firstName').value.trim();

    const lName = document.getElementById('lastName').value.trim();



    // 2. DUPLICATE CHECK

    const isDuplicate = students.some((s, idx) =>

        idx != editIndex &&

        s.firstName.toLowerCase() === fName.toLowerCase() &&

        s.lastName.toLowerCase() === lName.toLowerCase()

    );



    if (isDuplicate) {

        alert("⚠️ Name already exists in the system.");

        return;

    }



    // 3. HANDLE PHOTO

    let photoData = "";

    const photoFile = document.getElementById('studentPhoto').files[0];

    if (photoFile) {

        photoData = await getBase64(photoFile);

    } else if (editIndex !== "-1") {

        photoData = students[editIndex].photo; // Retain old photo if editing

    }



    const studentObj = {

        id: document.getElementById('idNum').value || "STU-" + Math.floor(1000 + Math.random() * 9000),

        firstName: fName,

        lastName: lName,

        middleName: document.getElementById('middleName').value.trim(),

        birthdate: dob,

        course: document.getElementById('course').value,

        yearLevel: document.getElementById('yearLevel').value,

        photo: photoData

    };



    if (editIndex === "-1") {

        students.push(studentObj);

    } else {

        students[editIndex] = studentObj;

    }



    resetForm();

    renderTable();

});



// Render Table

function renderTable() {

    const tableBody = document.getElementById('studentTableBody');

    const search = document.getElementById('searchInput').value.toLowerCase();

    const editIdx = document.getElementById('editIndex').value;

   

    tableBody.innerHTML = "";

   

    // Sort A-Z

    students.sort((a, b) => a.lastName.localeCompare(b.lastName));



    const filtered = students.filter(s =>

        s.lastName.toLowerCase().includes(search) ||

        s.firstName.toLowerCase().includes(search) ||

        s.course.toLowerCase().includes(search)

    );



    filtered.forEach((s) => {

        const realIdx = students.findIndex(item => item.id === s.id);

        const age = calculateAge(s.birthdate);

        const isEditing = editIdx == realIdx ? 'editing-row' : '';



        tableBody.innerHTML += `

            <tr class="align-middle ${isEditing}">

                <td class="ps-3 fw-bold text-muted small">${s.id}</td>

                <td class="fw-semibold">${s.lastName}, ${s.firstName}</td>

                <td><span class="badge bg-light text-dark border">${age} yrs</span></td>

                <td>${s.course}</td>

                <td class="text-center">

                    <div class="btn-group shadow-sm">

                        <button class="btn btn-sm btn-outline-primary" onclick="viewStudent(${realIdx})">View</button>

                        <button class="btn btn-sm btn-outline-warning" onclick="editStudent(${realIdx})">Edit</button>

                        <button class="btn btn-sm btn-outline-danger" onclick="deleteStudent(${realIdx})">Del</button>

                    </div>

                </td>

            </tr>

        `;

    });

}



// View Profile

function viewStudent(index) {

    const s = students[index];

    const age = calculateAge(s.birthdate);

    const photo = s.photo ? `<img src="${s.photo}" class="profile-preview mb-3 shadow">` : `<div class="display-1 mb-3">👤</div>`;



    document.getElementById('viewDetails').innerHTML = `

        ${photo}

        <h3 class="fw-bold mb-1">${s.firstName} ${s.lastName}</h3>

        <p class="text-primary fw-bold mb-4">${s.course} - Year ${s.yearLevel}</p>

        <div class="row border-top pt-3">

            <div class="col-6"><strong>Birthdate:</strong><br>${s.birthdate}</div>

            <div class="col-6"><strong>Age:</strong><br>${age} Years Old</div>

        </div>

    `;

    viewModal.show();

}



// Edit Record

function editStudent(index) {

    const s = students[index];

    document.getElementById('editIndex').value = index;

    document.getElementById('idNum').value = s.id;

    document.getElementById('lastName').value = s.lastName;

    document.getElementById('firstName').value = s.firstName;

    document.getElementById('middleName').value = s.middleName;

    document.getElementById('birthdate').value = s.birthdate;

    document.getElementById('course').value = s.course;

    document.getElementById('yearLevel').value = s.yearLevel;



    if (s.photo) {

        document.getElementById('currentPhotoContainer').classList.remove('d-none');

        document.getElementById('formPhotoPreview').src = s.photo;

    }



    document.getElementById('formTitle').innerText = "Update Record";

    document.getElementById('submitBtn').innerText = "Update Student";

    document.getElementById('submitBtn').className = "btn btn-success w-100 fw-bold";

    renderTable();

}



// Delete Record

function deleteStudent(index) {

    if (confirm("Permanently delete this student?")) {

        students.splice(index, 1);

        renderTable();

    }

}



// Reset Form

function resetForm() {

    document.getElementById('studentForm').reset();

    document.getElementById('editIndex').value = "-1";

    document.getElementById('idNum').value = "";

    document.getElementById('formTitle').innerText = "Register Student";

    document.getElementById('submitBtn').innerText = "Add Student";

    document.getElementById('submitBtn').className = "btn btn-primary w-100 fw-bold";

    document.getElementById('currentPhotoContainer').classList.add('d-none');

    renderTable();

}
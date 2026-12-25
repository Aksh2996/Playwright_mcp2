const { rejects } = require("assert/strict");

function fetchData() {
    return new Promise((resolve, reject) => {
    const data = "This is akshay";
    reject(data);
    });
}

function processData(data) {
    console.log("Processing data");
    console.log(data);
}

fetchData().then(processData);
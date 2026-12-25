const { rejects } = require("assert/strict");

function fetchData() {
    return new Promise((resolve, reject) => {
    const data = "This is akshay";
    resolve(data);
    });
}


async function main() {
    const data = await fetchData();
    console.log("Processing data");
    console.log(data);
}

main();
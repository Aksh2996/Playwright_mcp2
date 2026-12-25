function fetchdata(callback){
    setTimeout(function(){
        console.log("Fetching data from database");
        data={name:"John", age:30};
        callback(data);
    }, 1000);

}

function processdata(data){
    console.log("Processing data");
    console.log(data);
}

function modifydata(data){
    console.log("Modifying data");
    data.age=31;
    console.log(data);
}

fetchdata(processdata)
fetchdata(modifydata)
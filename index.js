"use strict";
const stream = require("stream");
const path = require("path");
const zlib = require("zlib");
const { pipeline } = require("stream");
const fs = require("fs");
const os = require("os");
const { EventEmitter } = require("events");
const http = require("http");

const event = new EventEmitter();
// Part 1
// Q1
let Q1 = () => {
  console.log({ File: __filename, Dir: __dirname });
};
// Q1();

// Q2
let Q2 = (filePath) => {
  let fileName = path.basename(filePath);
  console.log(fileName);
};
// Q2(__filename);

// Q3
let Q3 = (obj) => {
  console.log(path.format(obj));
};
// Q3(path.parse(__filename));

// Q4
let Q4 = (fileExt) => {
  return path.extname(fileExt);
};
// console.log(Q4(__filename));

// Q5
let Q5 = (filePath) => {
  let { name, ext } = path.parse(filePath);
  return { Name: name, Ext: ext };
};
// console.log(Q5(__filename));

// Q6
let Q6 = (filePath) => {
  return path.isAbsolute(filePath);
};
// console.log(Q6(__filename));

// Q7
let Q7 = (filePath) => {
  return path.join(filePath, "components", "App.js");
};
// console.log(Q7("src"));

// Q8
let Q8 = (filePath) => {
  return path.resolve(filePath);
};
// console.log(Q8("./index.js"));

// Q9
let Q9 = (path1, path2) => {
  return path.join(path1, path2);
};

// console.log(Q9("/folder1", "folder2/file.txt"));

// Q10
let Q10 = (filePath) => {
  let fileName = path.basename(filePath);
  fs.unlink(filePath, (err) => {
    if (err) {
      console.error("Error deleting file:", err);
      return;
    } else {
      console.log(`the ${fileName} is deleted `);
    }
  });
};
// Q10("./folder1/folder2/file.txt");

// Q11
let Q11 = (folderPath) => {
  try {
    fs.mkdirSync(folderPath, { recursive: true });
    console.log("Success");
  } catch (error) {
    console.error("Error creating folder:", error);
  }
};

// Q11("./folder1/folder2");

// Q12
let Q12 = () => {
  event.on("start", (message) => {
    console.log(message);
  });
  event.emit("start", "Welcome event triggered!");
};

// Q12();
let Q13 = (username) => {
  event.on("login", (user) => {
    console.log(user);
  });
  event.emit("login", `User logged in: ${username}`);
};

// Q13("Ahmed");

let Q14 = (filePath) => {
  try {
    let data = fs.readFileSync(filePath, "utf8");
    console.log(data);
  } catch (error) {
    console.log(error);
  }
};

// Q14("./notes.txt");

// Q15
let Q15 = (filePath, content) => {
  fs.writeFile(filePath, content, (err) => {
    if (err) {
      console.error("Error writing to file:", err);
      return;
    } else {
      console.log("File written successfully.");
    }
  });
};

// Q15("./async.txt", "Async save");

// Q16
let Q16 = (pathToCheck) => {
  try {
    const isExists = fs.existsSync(pathToCheck);
    console.log(isExists);
  } catch (error) {
    console.log(error);
  }
};

// Q16("./async.txt");

// Q17
let Q17 = () => {
  let platform = os.platform();
  let arch = os.arch();
  let computerdata = {
    Platform: platform,
    Arch: arch,
  };
  console.log(computerdata);
  return computerdata;
};

// Q17();

// Q18

let Q18 = (file) => {
  const readableStream = fs.createReadStream(file, { encoding: "utf8" });
  readableStream.on("data", (chunk) => {
    console.log(chunk);
  });
};

// Q18("./notes.txt")

// Q19

let Q19 = (sourceFile, destFile) => {
  const readStream = fs.createReadStream(sourceFile);
  const writeStream = fs.createWriteStream(destFile);
  readStream.pipe(writeStream);
  writeStream.on("finish", () => {
    console.log("File copied using streams");
  });
};

// Q19("./source.txt", "./dest.txt")

// Q20
let Q20 = (sourceFile, destFile) => {
  const readStream = fs.createReadStream(sourceFile);
  const gzip = zlib.createGzip();
  const writeStream = fs.createWriteStream(destFile);

  pipeline(readStream, gzip, writeStream, (err) => {
    if (err) console.error("Compression failed:", err);
    else console.log("File compressed using streams");
  });
};

// Q20("./data.txt", "./data.txt.gz")

// Part 2
const jsonFile = path.resolve("./users.json");

const sendJSON = (res, statusCode, payload) => {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
};

const server = http.createServer((req, res) => {
  const { url, method } = req;

  if (url === "/user" && method === "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const newUser = JSON.parse(body);

        fs.readFile(jsonFile, "utf-8", (err, data) => {
          if (err) {
            return sendJSON(res, 500, {
              message: "Internal Server Error reading file",
            });
          }

          const users = data && data.trim() ? JSON.parse(data) : [];

          const exists = users.find((u) => u.email === newUser.email);
          if (exists) {
            return sendJSON(res, 400, { message: "Email already exists!" });
          }

          const nextId =
            users.length > 0 ? Number(users[users.length - 1].id) + 1 : 1;
          const userWithId = { id: nextId, ...newUser };

          users.push(userWithId);

          fs.writeFile(jsonFile, JSON.stringify(users, null, 2), (err) => {
            if (err) {
              return sendJSON(res, 500, {
                message: "Internal Server Error writing file",
              });
            }
            sendJSON(res, 201, {
              message: "User added successfully!",
              user: userWithId,
            });
          });
        });
      } catch (parseError) {
        sendJSON(res, 400, { message: "Invalid JSON format in body" });
      }
    });
  } else if (url.startsWith("/user/") && method === "PATCH") {
    const id = url.split("/")[2];
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const updatedData = JSON.parse(body);

        fs.readFile(jsonFile, "utf-8", (err, data) => {
          if (err) {
            return sendJSON(res, 500, {
              message: "Internal Server Error reading file",
            });
          }

          let users = data && data.trim() ? JSON.parse(data) : [];
          let userIndex = users.findIndex((u) => u.id == id);

          if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...updatedData };

            fs.writeFile(jsonFile, JSON.stringify(users, null, 2), (err) => {
              if (err) {
                return sendJSON(res, 500, {
                  message: "Internal Server Error writing file",
                });
              }
              sendJSON(res, 200, {
                message: "User updated successfully!",
                user: users[userIndex],
              });
            });
          } else {
            sendJSON(res, 404, { message: "User not found" });
          }
        });
      } catch (parseError) {
        sendJSON(res, 400, { message: "Invalid JSON format in body" });
      }
    });
  } else if (url.startsWith("/user/") && method === "DELETE") {
    const id = url.split("/")[2];

    fs.readFile(jsonFile, "utf-8", (err, data) => {
      if (err) {
        return sendJSON(res, 500, {
          message: "Internal Server Error reading file",
        });
      }

      let users = data && data.trim() ? JSON.parse(data) : [];
      let userIndex = users.findIndex((u) => u.id == id);

      if (userIndex !== -1) {
        users.splice(userIndex, 1);

        fs.writeFile(jsonFile, JSON.stringify(users, null, 2), (err) => {
          if (err) {
            return sendJSON(res, 500, {
              message: "Internal Server Error writing file",
            });
          }
          sendJSON(res, 200, { message: "User deleted successfully!" });
        });
      } else {
        sendJSON(res, 404, { message: "User not found" });
      }
    });
  } else if ((url === "/user" || url === "/") && method === "GET") {
    fs.readFile(jsonFile, "utf-8", (err, data) => {
      if (err) {
        return sendJSON(res, 500, {
          message: "Internal Server Error reading file",
        });
      }
      const users = data && data.trim() ? JSON.parse(data) : [];
      sendJSON(res, 200, users);
    });
  } else if (url.startsWith("/user/") && method === "GET") {
    const id = url.split("/")[2];

    fs.readFile(jsonFile, "utf-8", (err, data) => {
      if (err) {
        return sendJSON(res, 500, {
          message: "Internal Server Error reading file",
        });
      }

      let users = data && data.trim() ? JSON.parse(data) : [];
      let findUser = users.find((u) => u.id == id);

      if (findUser) {
        sendJSON(res, 200, findUser);
      } else {
        sendJSON(res, 404, { message: "User not found" });
      }
    });
  } else {
    sendJSON(res, 404, { message: "Route not found" });
  }
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

const mongoose = require("mongoose");
const dns = require("node:dns");

require("dotenv").config();

//Node.js에서 사용할 DNS 서버 지정
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const dbConnect = async () => {
  try {
    const connect = await mongoose.connect(process.env.DB_CONNECT);
    console.log("DB connected");
  } catch (err) {
    console.log(err);
  }
};

module.exports = dbConnect;

// db 연결 파일

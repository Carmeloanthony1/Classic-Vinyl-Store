function basic_auth_header(){
    const secretkey = process.env.XENDIT_KEY;
    if(!secretkey){
        throw new Error("secretkey belum terdaftar di .env");
    }
    const encoded = Buffer.from(`${secretkey}:`).toString("base64");
    return `Basic ${encoded}`;
    //return dia sebagai basic Auth, soalnya Xendit itu pakai basic Auth 

    //aturan basic auth adalah username:password, tapi disini passwordnya kosong
}
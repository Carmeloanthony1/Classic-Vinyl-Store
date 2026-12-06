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

async function invoice(payload){
    const response = await fetch("https://api.xendit.co/v2/invoices", {
        method: "POST",
        headers: {
            Authorization: basic_auth_header(),
            "Content-Type" :  "application/json",
        },
        body: JSON.stringify(payload),
    });

    const data = await response.json();

    if(!response.ok){
        throw new Error(`Gagal membuat invoice (${response.status}: ${JSON.stringify(data)})`);
    }
    return data;
}

module.exports = {
    invoice,
};
//fungsinya di export biar bisa di tangkep ke file lain

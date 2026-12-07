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

async function create_VA({ external_id, bank_code, name, expected_amount}){
    const secretkey = process.env.XENDIT_SECRET_KEY;
    const expirationDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const response = await axios.port(
        "https://api.xendit.co/callback_virtual_accounts",
        {
            external_id,
            bank_code,
            name,
            is_closed:true,
            is_single_use:true, 
            expected_amount,
            expiration_date: expirationDate
        },
        {
            headers: {
                Authorization: basic_auth_header(),
                "Content-Type" : "application/json"
            }
        }
    );

    return response.data;
}

module.exports = { create_VA };
//fungsinya di export biar bisa di tangkep ke file lain

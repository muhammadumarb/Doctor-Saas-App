function generateOtp(){
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function getOtpHtml(otp){
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OTP</title>
        <style>
            body{
                background-color: #f2f2f2;
                font-family: Arial, Helvetica, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                margin: 0;
            }
            h1{
                color: #333;
                font-size: 2rem;
            }
            p{
                color: #333;
                font-size: 1.5rem;
            }
    </head>
    <body>
        <h1>OTP</h1>
        <p>Your OTP is ${otp}</p>
    </body>
    </html>`;
}
module.exports = {generateOtp,getOtpHtml}
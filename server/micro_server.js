const express = require('express');
const app = express();
console.log('Micro server starting...');
app.listen(3001, () => {
    console.log('Micro server running on 3001');
    process.exit(0);
});

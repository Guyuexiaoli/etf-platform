// 获取ETF历史日线数据
const https = require('https');

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers, body: '' };
    }

    const ticker = event.queryStringParameters?.ticker || '513500';
    const days = parseInt(event.queryStringParameters?.days || '60');

    const url = `https://push2his.eastmoney.com/api/qt/stock/kline/get?secid=1.${ticker}&klt=101&fqt=1&lmt=${days}`;

    try {
        const data = await fetchData(url);
        const json = JSON.parse(data);

        if (!json.data?.klines) throw new Error('无数据');

        const prices = [];
        const dates = [];
        for (let i = 0; i < json.data.klines.length; i++) {
            const parts = json.data.klines[i].split(',');
            dates.push(parts[0]);
            prices.push(parseFloat(parts[2]));
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, data: { code: ticker, dates, prices, closes: prices } })
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ success: false, error: error.message })
        };
    }
};

function fetchData(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
            res.on('error', reject);
        }).on('error', reject);
    });
}
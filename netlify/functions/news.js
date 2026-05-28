// netlify/functions/news.js
// 获取真实财经新闻（使用 Mediastack API）

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
    };

    const category = event.queryStringParameters?.category || 'business';
    const limit = event.queryStringParameters?.limit || 12;

    const API_KEY = process.env.MEDIASTACK_API_KEY;

    if (!API_KEY) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: 'API Key not configured'
            })
        };
    }

    const url = `https://api.mediastack.com/v1/news?access_key=${API_KEY}&categories=${category}&languages=en,zh&limit=${limit}&sort=published_desc`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.info || 'API Error');
        }

        const articles = (data.data || []).map(article => ({
            title: article.title || '无标题',
            time: article.published_at ? article.published_at.split('T')[0] : '',
            source: article.source || '未知来源',
            desc: article.description || '暂无简介',
            img: article.image || 'https://picsum.photos/id/104/400/200',
            url: article.url
        }));

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                data: articles
            })
        };

    } catch (error) {
        console.error('News API Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: error.message
            })
        };
    }
};
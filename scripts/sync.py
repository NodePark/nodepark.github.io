import json,os,urllib.request as http,urllib.parse as url,re,datetime,pathlib
path=pathlib.Path("channels.json")
data=json.loads(path.read_text())
now=datetime.datetime.now(datetime.timezone.utc).isoformat()
def get(endpoint,token,**params):
    request=http.Request(endpoint+'?'+url.urlencode(params),headers={'Authorization':'Bearer '+token})
    with http.urlopen(request,timeout=15) as response:return json.load(response)
def meta(endpoint,**params):
    return get('https://graph.facebook.com/v25.0/'+endpoint,os.environ['META_PAGE_TOKEN'],**params)
def facebook():
    page=meta('me',fields='id,followers_count,fan_count')
    if page['id']!='1442028135670817':raise ValueError('Unexpected Facebook page')
    data['fb']={'followers':page['followers_count'],'likes':page.get('fan_count'),'at':now}
def instagram():
    token=os.environ['IG_ACCESS_TOKEN'].strip()
    base='https://graph.facebook.com/v25.0/'
    def api(endpoint,**params):
        return get(base+endpoint,token,**params)
    try:
        user=api('17841453334262491',fields='id,username,followers_count')
    except http.HTTPError as exc:
        if exc.code not in (400,401,403):raise
        error=json.loads(exc.read()).get('error',{})
        print('Unified login API status:', exc.code, 'code:', int(error.get('code',0)), 'subcode:',int(error.get('error_subcode',0)))
        base='https://graph.instagram.com/v25.0/'
        user=api('me',fields='id,username,followers_count')
    ig=user['id']
    if user['username'].lower()!='nodepark.ai':raise ValueError()
    result={'followers':user['followers_count'],'at':now}
    after={}; seen=set();views=[];episodes={};count=0
    while True:
        page=api(ig+'/media',fields='id,media_product_type,caption,permalink,timestamp',limit=50,**after)
        for item in page['data']:
            if item.get('media_product_type')!='REELS' or item['id'] in seen:continue
            seen.add(item['id']);count+=1
            match=re.search(r'(?<![가-힣])#?윤설(?:\s*시리즈)?[ _#·-]*(?:EP\.?\s*0*([1-9]\d{0,2})|0*([1-9]\d{0,2})\s*화)(?!\d)',item.get('caption') or '',re.I)
            if match and re.fullmatch(r'https://www\.instagram\.com/(?:reel|p)/[\w-]+/?',item['permalink']):
                episodes.setdefault(str(int(match[1] or match[2])),item['permalink'])
            try:
                v=api(item['id']+'/insights',metric='views')['data'][0]['values'][0]['value']
                if type(v)==int and v>=0:views.append(v)
            except Exception:pass
        if not page.get('paging',{}).get('next'):break
        cursor=page['paging']['cursors']['after']
        if cursor==after.get('after'):raise ValueError()
        after={'after':cursor}
    if count and not views:print('::warning::No Reel insights available. Check Instagram insights permission.')
    result.update(count=count,sampled=len(views),views=sum(views) if views else None,avg=round(sum(views)/len(views)) if views else None)
    data.update(ig=result,episodes=episodes)
def twitter():
    x=get('https://api.x.com/2/users/by/username/Node_Park',os.environ['X_BEARER_TOKEN'],**{'user.fields':'public_metrics'})['data']['public_metrics']
    data['x']={'followers':x['followers_count'],'posts':x['tweet_count'],'at':now}
if __name__=='__main__':
    failures=[]
    for fn,key in [(facebook,'META_PAGE_TOKEN'),(instagram,'IG_ACCESS_TOKEN'),(twitter,'X_BEARER_TOKEN')]:
        if not os.getenv(key) or fn==twitter and os.getenv('ENABLE_X')!='true':continue
        try:fn()
        except Exception as exc:
            failures.append(fn.__name__);print('::warning::',fn.__name__,type(exc).__name__,getattr(exc,'code',''))
    path.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
    if failures: print('Unavailable:',failures)

// ==========================================
// COURSE SYLLABUS (9 chapters, 40 lessons)
// ------------------------------------------
// chapters = [ [chapterName, folderColour, [ [lessonId, lessonTitle], ... ]], ... ]
// The lessonId must match a defineLesson(id, ...) call in
// lessons/0X-*.js. To add a lesson: add it here, then define it
// in the matching chapter file (see lessons/kit.js).
// ==========================================

const chapters = [
 ['Foundations','#c7a46d',[['request','How a Request Travels'],['latency','Latency & Throughput'],['napkin-math','Napkin Math']]],
 ['Scaling','#399b58',[['vertical-horizontal','Vertical vs Horizontal Scaling'],['load-balancing','Load Balancing'],['stateless','Stateless Services'],['caching','Caching'],['content-delivery','Content Delivery']]],
 ['Data & Storage','#8661cc',[['sql-nosql','SQL vs NoSQL'],['indexes','Indexes'],['storage-engines','Storage Engines'],['replication','Replication'],['sharding','Sharding'],['consistent-hashing','Consistent Hashing'],['unique-ids','Unique IDs at Scale'],['cap','CAP & Consistency'],['consensus','Consensus & Leader Election'],['transactions','Transactions & Isolation'],['files-media','Files & Media']]],
 ['Communication','#e88c50',[['rest-rpc-graphql','REST, RPC & GraphQL'],['queues','Message Queues'],['pubsub','Pub/Sub & Events'],['realtime','Real-time Updates']]],
 ['Reliability','#3289ca',[['failover','Redundancy & Failover'],['rate-limiting','Rate Limiting'],['timeouts','Timeouts & Retries'],['observability','Observability']]],
 ['Architecture','#329d92',[['monolith','Monolith vs Microservices'],['discovery','Service Discovery & Gateways'],['sagas','Sagas & Distributed Transactions'],['batch-stream','Batch & Stream Processing']]],
 ['Security','#cc5276',[['authentication','Authentication'],['authorization','Authorization'],['encryption','Encryption & Secrets']]],
 ['Shipping','#929d43',[['testing','Testing'],['cicd','CI/CD & Deployments']]],
 ['Whole Systems','#64748b',[['hld-lld','HLD & LLD'],['url-shortener','Design a URL Shortener'],['news-feed','Design a News Feed'],['chat','Design a Chat System']]]
];
const catalog=chapters.flatMap(([chapter,color,items],ci)=>items.map(([id,title],i)=>({id,title,chapter,ci,i,total:items.length,color})));const lessons={};

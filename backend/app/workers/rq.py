from redis import Redis
from rq import Worker, Queue
from app.core.config import settings

listen = ["default"]

def main():
    redis = Redis.from_url(settings.REDIS_URL)
    queues = [Queue(name, connection=redis) for name in listen]
    worker = Worker(queues)
    worker.work(with_scheduler=False)

if __name__ == "__main__":
    main()

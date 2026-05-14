all:
	@docker compose up -d --build
down:
	@docker compose down
re: down all
	
clean:
	docker compose down -v --rmi all
.PHONY: all re down clean
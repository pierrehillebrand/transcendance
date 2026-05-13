NAME = transcendence

DIR = /home/lusavign/mydir
DC_YAML = docker-compose.yml
DC = docker compose -f $(DC_YAML)

all:
	mkdir -p $(DIR)
	@echo "Created MyDir directory for volumes"
	docker compose -f $(DC_YAML) up -d --build
	@echo "Successfully created container"

down:
	@docker compose down
re: down all
	
clean:
	docker compose down -v --rmi all
.PHONY: all re down clean
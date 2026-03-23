#!/bin/bash

PROJECT="reconsense"

echo "Creating project structure..."

mkdir -p $PROJECT/{src,tests}
mkdir -p $PROJECT/{vision,product,design,architecture/diagrams,engineering,data/schemas,recon_engine,ai_agents,prompts}

mkdir -p $PROJECT/.cursor/{rules,prompts,automations}

# Vision
touch $PROJECT/vision/problem_statement.md
touch $PROJECT/vision/product_vision.md

# Product
touch $PROJECT/product/prd.md
touch $PROJECT/product/epics.md
touch $PROJECT/product/user_stories.md

# Design
touch $PROJECT/design/design_system.md
touch $PROJECT/design/ui_patterns.md
touch $PROJECT/design/screen_flows.md

# Architecture
touch $PROJECT/architecture/system_architecture.md
touch $PROJECT/architecture/service_architecture.md
touch $PROJECT/architecture/data_flow.md

# Engineering
touch $PROJECT/engineering/tech_stack.md
touch $PROJECT/engineering/coding_guidelines.md
touch $PROJECT/engineering/testing_guidelines.md

# Data
touch $PROJECT/data/data_models.md

# Recon engine
touch $PROJECT/recon_engine/matching_rules.md
touch $PROJECT/recon_engine/tolerance_logic.md
touch $PROJECT/recon_engine/exception_workflow.md

# AI agents
touch $PROJECT/ai_agents/test_agent.md
touch $PROJECT/ai_agents/code_review_agent.md
touch $PROJECT/ai_agents/bug_agent.md
touch $PROJECT/ai_agents/doc_agent.md

# Cursor context
touch $PROJECT/.cursor/context.md
touch $PROJECT/.cursor/rules/coding_rules.md
touch $PROJECT/.cursor/rules/architecture_rules.md
touch $PROJECT/.cursor/rules/testing_rules.md
touch $PROJECT/.cursor/prompts/code_review_prompt.md
touch $PROJECT/.cursor/prompts/test_generation_prompt.md

echo "ReconSense project scaffold created."

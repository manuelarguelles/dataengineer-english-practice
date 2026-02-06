// Misiones estilo HDUs de Jira para Data Engineers
export const missions = [
  {
    id: "DE-001",
    title: "Create Customer Data Pipeline",
    type: "Story",
    priority: "High",
    status: "To Do",
    level: "beginner",
    points: 100,
    estimatedTime: "15 min",
    description: `As a Data Analyst, I need a daily pipeline that ingests customer data from our CRM API so that I can analyze customer behavior patterns.`,
    acceptanceCriteria: [
      "Pipeline runs daily at 6 AM UTC",
      "Data is stored in Delta Lake format",
      "Include data validation checks",
      "Document the pipeline in the README"
    ],
    technicalContext: `The CRM API endpoint is: https://api.company.com/customers
Authentication: Bearer token stored in secrets
Expected volume: ~50,000 records daily`,
    vocabularyFocus: ["pipeline", "ingest", "validation", "endpoint", "bearer token"]
  },
  {
    id: "DE-002", 
    title: "Implement Data Quality Checks",
    type: "Story",
    priority: "Medium",
    status: "To Do",
    level: "intermediate",
    points: 150,
    estimatedTime: "20 min",
    description: `As a Data Engineer, I need to implement automated data quality checks for the sales_transactions table so that we can ensure data reliability before it reaches the analytics layer.`,
    acceptanceCriteria: [
      "Check for null values in required columns",
      "Validate date formats",
      "Verify referential integrity with customers table",
      "Alert via Slack if quality score drops below 95%"
    ],
    technicalContext: `Table: bronze.sales_transactions
Required columns: transaction_id, customer_id, amount, transaction_date
Reference table: silver.customers`,
    vocabularyFocus: ["data quality", "referential integrity", "null values", "threshold", "alerting"]
  },
  {
    id: "DE-003",
    title: "Optimize Slow Running Query",
    type: "Bug",
    priority: "Critical",
    status: "To Do",
    level: "advanced",
    points: 200,
    estimatedTime: "25 min",
    description: `The monthly_sales_report query is taking over 45 minutes to complete. The business team needs this report within 10 minutes for their morning standup.`,
    acceptanceCriteria: [
      "Query execution time under 10 minutes",
      "No changes to output schema",
      "Document optimization techniques used",
      "Add query execution metrics logging"
    ],
    technicalContext: `Current query joins 5 tables with ~100M rows total
No partitioning currently implemented
Running on a 4-node cluster`,
    vocabularyFocus: ["optimization", "partition", "shuffle", "broadcast join", "execution plan"]
  },
  {
    id: "DE-004",
    title: "Build Real-time Streaming Pipeline",
    type: "Story",
    priority: "High",
    status: "To Do",
    level: "advanced",
    points: 250,
    estimatedTime: "30 min",
    description: `As a Product Manager, I need real-time user activity data to power our recommendation engine so that users see personalized content within seconds of their actions.`,
    acceptanceCriteria: [
      "Process events within 5 seconds of occurrence",
      "Handle at least 10,000 events per second",
      "Implement exactly-once processing semantics",
      "Store processed data in Delta Lake with CDC"
    ],
    technicalContext: `Source: Kafka topic 'user-activity-events'
Schema: user_id, event_type, timestamp, metadata (JSON)
Target: Delta table silver.user_activity`,
    vocabularyFocus: ["streaming", "real-time", "latency", "throughput", "exactly-once", "CDC"]
  },
  {
    id: "DE-005",
    title: "Create Data Lakehouse Architecture",
    type: "Story",
    priority: "Medium",
    status: "To Do",
    level: "intermediate",
    points: 175,
    estimatedTime: "25 min",
    description: `As the Data Platform Lead, I need a medallion architecture implemented for our new data lakehouse so that data flows cleanly from raw to curated layers.`,
    acceptanceCriteria: [
      "Bronze layer: raw data with minimal transformation",
      "Silver layer: cleaned, deduplicated, and typed data",
      "Gold layer: aggregated business-level tables",
      "Document data lineage between layers"
    ],
    technicalContext: `Storage: Azure Data Lake Gen2
Processing: Databricks with Unity Catalog
Data domains: Sales, Marketing, Operations`,
    vocabularyFocus: ["medallion architecture", "bronze", "silver", "gold", "data lineage", "lakehouse"]
  },
  {
    id: "DE-006",
    title: "Fix Data Skew in Join Operation",
    type: "Bug",
    priority: "High",
    status: "To Do",
    level: "advanced",
    points: 225,
    estimatedTime: "20 min",
    description: `The customer_orders join is failing with OOM errors on some executors. Investigation shows that 80% of orders belong to just 5 enterprise customers.`,
    acceptanceCriteria: [
      "No OOM errors during job execution",
      "Even data distribution across executors",
      "Job completion time under 30 minutes",
      "Implement salting technique for skewed keys"
    ],
    technicalContext: `Left table: orders (500M rows, 5 keys have 400M rows)
Right table: customers (1M rows)
Cluster: 10 nodes, 64GB RAM each`,
    vocabularyFocus: ["data skew", "salting", "OOM", "executor", "partition", "hot key"]
  },
  {
    id: "DE-007",
    title: "Implement SCD Type 2 for Dimensions",
    type: "Story",
    priority: "Medium",
    status: "To Do",
    level: "intermediate",
    points: 150,
    estimatedTime: "20 min",
    description: `As a Business Analyst, I need to track historical changes in customer attributes so that I can analyze how customer segments evolve over time.`,
    acceptanceCriteria: [
      "Track all changes to customer tier and region",
      "Maintain valid_from and valid_to timestamps",
      "Current records have valid_to = NULL",
      "Support point-in-time queries"
    ],
    technicalContext: `Source: daily customer snapshot from CRM
Target: dim_customer_scd2
Key columns: customer_id
Tracked columns: tier, region, account_manager`,
    vocabularyFocus: ["SCD Type 2", "slowly changing dimension", "valid_from", "valid_to", "historical tracking"]
  },
  {
    id: "DE-008",
    title: "Set Up CI/CD for Data Pipelines",
    type: "Task",
    priority: "Medium",
    status: "To Do",
    level: "beginner",
    points: 125,
    estimatedTime: "15 min",
    description: `As a DevOps Engineer, I need automated testing and deployment for our Spark jobs so that we can safely release changes to production.`,
    acceptanceCriteria: [
      "Unit tests run on every PR",
      "Integration tests run on merge to main",
      "Automatic deployment to staging environment",
      "Manual approval gate for production"
    ],
    technicalContext: `Repository: GitHub
CI/CD: GitHub Actions
Environments: dev, staging, production
Testing framework: pytest with pyspark`,
    vocabularyFocus: ["CI/CD", "unit test", "integration test", "deployment", "staging", "production"]
  },
  {
    id: "DE-009",
    title: "Migrate Legacy ETL to Spark",
    type: "Story",
    priority: "Low",
    status: "To Do",
    level: "intermediate",
    points: 175,
    estimatedTime: "25 min",
    description: `As a Data Engineer, I need to migrate our nightly ETL jobs from legacy SQL Server SSIS packages to Spark so that we can handle increasing data volumes.`,
    acceptanceCriteria: [
      "Exact output parity with existing SSIS jobs",
      "Processing time improvement of at least 50%",
      "Parallel execution where possible",
      "Rollback plan documented"
    ],
    technicalContext: `Current: 15 SSIS packages, sequential execution, 8 hours runtime
Target: Databricks jobs with dependencies
Data volume: 2TB daily`,
    vocabularyFocus: ["ETL", "migration", "SSIS", "parity", "rollback", "legacy system"]
  },
  {
    id: "DE-010",
    title: "Design Data Catalog Integration",
    type: "Story",
    priority: "Low",
    status: "To Do",
    level: "beginner",
    points: 100,
    estimatedTime: "15 min",
    description: `As a Data Governance Lead, I need all our tables registered in the data catalog so that analysts can discover and understand available datasets.`,
    acceptanceCriteria: [
      "All production tables registered in Unity Catalog",
      "Business descriptions for all columns",
      "Data classification tags (PII, sensitive, public)",
      "Ownership and stewardship assigned"
    ],
    technicalContext: `Catalog: Databricks Unity Catalog
Tables to register: 150+ tables across 3 schemas
Integration: Automated via API`,
    vocabularyFocus: ["data catalog", "metadata", "data governance", "PII", "data steward", "discoverability"]
  }
];

export default missions;

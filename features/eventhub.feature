@eventhub
Feature: EventHub event creation and visibility
  As an authenticated EventHub user
  I want to see an event created through the Events API
  So that API-created events are available in the event list

  Scenario: An API-created event is visible to an authenticated user
    Given I sign in to EventHub through the UI
    And I create a new event through the Events API
    When I navigate to the events page
    Then the created event title is visible

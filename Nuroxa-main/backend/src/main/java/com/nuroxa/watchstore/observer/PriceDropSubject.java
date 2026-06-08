package com.nuroxa.watchstore.observer;

import java.util.ArrayList;
import java.util.List;

/**
 * Subject class managing and invoking Observers.
 */
public class PriceDropSubject {

    private final List<Observer> observers = new ArrayList<>();

    public void registerObserver(Observer observer) {
        observers.add(observer);
    }

    public void removeObserver(Observer observer) {
        observers.remove(observer);
    }

    public void notifyObservers(String watchName, double oldPrice, double newPrice) {
        for (Observer observer : observers) {
            observer.update(watchName, oldPrice, newPrice);
        }
    }
}
